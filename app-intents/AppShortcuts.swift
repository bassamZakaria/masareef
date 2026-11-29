import AppIntents

struct AppShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: AddBankSmsIntent(),
      phrases: ["Add bank SMS to \(.applicationName)"],
      shortTitle: "Add bank SMS",
      systemImageName: "message"
    )
  }
}
