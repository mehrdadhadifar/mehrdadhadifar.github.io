---
title: "Why only 4% of our Android app was obfuscated"
description: "R8 was on, but a few keep rules were quietly protecting almost every class. How I found them, and what broke when renaming finally worked."
publishedAt: 2026-12-07
topics: ["Android", "R8", "Build quality"]
---

Google Play Console told us that only **4%** of our Android app was obfuscated.

That made no sense. R8 was on, our release builds were minified, and we had been shipping that way for years. R8 was doing exactly what we asked. We just didn't understand what we had asked for.

## The obvious suspects

I started with our own keep rules. Three were clearly too broad:

```text
-keep class com.example.app.** { *; }
-keep class **$* { *; }
-keep class * { public <init>(...); }
```

The first keeps every class in our app. The second keeps every nested class, even inside libraries. The third looks as if it's about constructors, but it keeps every class there is. Rules like these are often added to stop one crash, and then nobody dares to remove them.

I added `allowobfuscation` to all three. R8 still couldn't remove those classes, but these rules no longer stopped it from renaming them.

## One R8 pass instead of many

Our library modules had a different problem. Each was minified on its own, before the app's R8 pass, so R8 never saw the whole app at once. I turned that off and let the app module do all the work:

```kotlin
// In each library module
defaultConfig {
    consumerProguardFiles("proguard-rules.pro")
}
buildTypes {
    release { isMinifyEnabled = false }
}
```

A module's `proguardFiles` are used when that module is minified. Its `consumerProguardFiles` are passed on to the app, which is what we needed.

We already had a `consumerProguardFiles` line, but it pointed to `proguard_rules.pro`, with an underscore. The real files used a hyphen. The build never complained.

Even after all this, something was still keeping our class names.

## The rule that looked harmless

This one was left:

```text
-keep class * {
    native <methods>;
}
```

We use native libraries for voice calls, so a rule about native methods looked normal. I read it as *"keep the classes that have native methods."*

That isn't what it means. In a `-keep` rule, the part before the braces chooses the **classes**. The part inside only says which **members** to keep in them. It doesn't filter the classes.

So `class *` matched everything, and R8 read the rule as:

> Keep every class in the app. If one has native methods, keep those too.

It was the same trap as the constructor rule, and it explains why my earlier fixes weren't enough. **Keep rules add up.** If four rules protect a class and you fix three, its name is still protected.

This is what I wanted:

```text
-keepclasseswithmembernames,includedescriptorclasses class * {
    native <methods>;
}
```

It only prevents renaming for classes that actually have native methods, and for those native methods themselves.

```kotlin
class AudioEngine {
    external fun start()   // native, so both names are kept
}

class ProfileFormatter {
    fun format() { }       // not native, so R8 can rename it
}
```

One more thing needed protection. The Navigation component finds some argument types by class name, so those names have to stay:

```text
-keepnames class com.example.app.** implements android.os.Parcelable
-keepnames class com.example.app.** implements java.io.Serializable
-keepnames class com.example.app.** extends java.lang.Enum
```

## Then renaming broke our JSON

For years, almost nothing in our code had been renamed, and some of it had come to depend on that. Some of our chat models looked like this:

```kotlin
data class ChatPayload(
    val chatId: String,
    val type: ChatType,
)
```

There is no `@SerializedName` here. With our default Gson configuration, field names were effectively part of the JSON contract. Once R8 renames `chatId` to `a`, Gson looks for a key called `a`, doesn't find it, and leaves the field `null`.

Kotlin doesn't protect you. Gson can create an object without calling its constructor, so a field declared as non-null can still be null. Nothing fails while parsing. The crash comes later, in code that looks correct.

We fixed it in two ways. First, we kept the field names of the models that Gson reads by name:

```text
-keep class com.example.app.chat.model.** { <fields>; }
```

We tried the narrower `-keepclassmembers` first, but `mapping.txt` showed that the fields were still being renamed. So we used `-keep`, which also keeps the class names.

Second, we checked the important fields after parsing. A bad message is now skipped and logged. Our chats are end-to-end encrypted, so we log the kind of failure and never the content.

For new models, I'd put `@SerializedName` on every field, so that the JSON format never depends on the name of a Kotlin property.

## The same problem, saved to disk

We also stored some objects in the local database as JSON, and there the problem is harder to see.

Within one release, everything works. The app writes a field as `a` and reads it back as `a`. But the next release may call that field `c`, and then the saved data can't be read.

A test caught this before we shipped it, and the fix was another rule to keep those field names. It's easy to miss, because testing a single build isn't enough. You have to write data with one release and read it with the next.

## The result

In a recent release build, **59% of the classes listed in the mapping file had been renamed**, including library classes. Play Console calculates its score differently, so I wouldn't compare that directly with the 4%. But R8 is finally doing its job.

We aren't finished. Some of our rules now allow renaming but still stop R8 from removing unused code. That's the next cleanup.

## Check your own app

R8 writes two useful files to `app/build/outputs/mapping/<variant>/`.

**`configuration.txt`** contains every rule in your build, including those added by libraries. Look for rules that match everything:

```bash
grep -nE '^-keep[a-z,]* class \*\*? ' configuration.txt
```

Not every result is a problem. Look most carefully at a plain `-keep class * {`.

**`mapping.txt`** shows what was renamed. This counts the classes:

```bash
awk '/^[^ #].* -> .*:$/ { total++; if ($1 ":" != $3) renamed++ }
  END { printf "%d of %d classes renamed (%.0f%%)\n", renamed, total, 100 * renamed / total }' mapping.txt
```

This percentage represents renamed classes among the class mappings in `mapping.txt`, not the percentage of all classes in the APK.

## What I took from this

- **Turning a tool on doesn't mean it's working.** R8 was on for years. We only learned the truth when we looked at a number.
- **Every keep rule needs a reason.** If nobody knows why a rule is there, nobody can safely remove it. I now write the reason next to the rule.
- **Fixing a setting can reveal hidden dependencies.** Plan for that, and test the release build, not only the debug one.

The last rule was three lines long and looked sensible. It's worth checking whether you have one like it.

*Built with Android Gradle Plugin 8.12.2, Gradle 8.14.3, R8 8.12.14 and Gson 2.11.0.*
