# Design decisions

## 001 · Expo with a local native module

React Native provides the application UI. Android foreground execution, tiles and widgets require native entry points. Keep their component names stable so existing launchers retain references. Reproduce generated project changes through Expo plugins.

## 002 · Shared Go engine

A single mobile library provides both protocols and common permission checks. This permits local socket tests without an Android device. Changes to exported Go interfaces require rebuilding the AAR and validating Kotlin against it.

## 003 · Folder grants and encrypted settings

Android document tree grants restrict sharing to a user-selected folder. Provider capabilities vary, particularly for random access and moves. Android Keystore protects the encryption key for persisted credentials. Preserve the alias and ciphertext format across upgrades.

## 004 · Feature boundaries

The app shell renders tabs and owns navigation. Screens depend on typed services, never raw JSON or native module imports. Changes to the native protocol must update both the Zod schemas and synthetic response fixtures. The polling hook serializes reads and stops scheduling while Android is in the background.

## 005 · Foreground server lifetime

The foreground service owns the protocol listeners even when React is suspended. Home, the notification, tile and widget use the native controller. The controller stops sharing on network loss or the configured idle timeout. Starting a server requires an explicit user action.

## 006 · Local diagnostics

SQLite retains bounded local history independently of the JavaScript runtime. The export service accepts known event text only. Extend the message allowlist alongside new native log messages and test both JSON and plain-text export. General provider errors can contain paths or credentials.

## 007 · Reproducible builds

Commit the npm lockfile, Go module files and Expo config plugin. Generate the Android project and native AAR locally. Keep SDKs, signing material and artifacts out of Git. EAS receives the ignored AAR during upload. Match Java, Android and Go versions to the build workflow when investigating differences.

## 008 · Release verification

Run Android unit tests on the module's debug test variant and package the application in release mode. The APK verifier checks signing, alignment and expected entries. Device and upgrade testing remain separate because JVM tests cannot model launcher state, manufacturer background limits or document providers.
