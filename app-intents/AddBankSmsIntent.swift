import AppIntents
internal import ExpoAppIntents

struct AddBankSmsIntent: AppIntent {
  static let title: LocalizedStringResource = "Add bank SMS"
  static let description = IntentDescription("Sends a bank SMS to Masareef. It is added the next time you open the app.")
  static let openAppWhenRun: Bool = false

  @Parameter(title: "Text")
  var text: String

  @MainActor
  func perform() async throws -> some IntentResult {
    await AppIntentDispatcher.shared.dispatch(name: "addBankSms", params: ["text": .string(text)])
    return .result()
  }
}
