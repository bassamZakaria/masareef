package dev.bassamzakaria.smsreader

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.provider.Telephony

class SmsReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action != Telephony.Sms.Intents.SMS_RECEIVED_ACTION) return
    val parts = Telephony.Sms.Intents.getMessagesFromIntent(intent) ?: return
    parts.groupBy { it.displayOriginatingAddress }
      .filterKeys { BankSms.isBankSender(it) }
      .values
      .map { group -> group.joinToString("") { it.displayMessageBody ?: "" } }
      .filter { it.isNotBlank() }
      .forEach { body ->
        BankSms.enqueue(context, body)
        BankSms.listener?.invoke(body)
      }
  }
}
