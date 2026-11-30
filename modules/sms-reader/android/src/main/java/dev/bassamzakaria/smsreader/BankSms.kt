package dev.bassamzakaria.smsreader

import android.content.Context
import org.json.JSONArray

object BankSms {
  private val SENDER_HINTS = listOf("hsbc", "nbe", "ahly")
  private const val PREFS = "masareef_sms"
  private const val KEY = "pending"
  private const val MAX_PENDING = 500

  fun isBankSender(address: String?): Boolean {
    val a = address?.lowercase() ?: return false
    return SENDER_HINTS.any { a.contains(it) }
  }

  @Synchronized
  fun enqueue(context: Context, body: String) {
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val list = JSONArray(prefs.getString(KEY, "[]"))
    list.put(body)
    while (list.length() > MAX_PENDING) list.remove(0)
    prefs.edit().putString(KEY, list.toString()).commit()
  }

  @Synchronized
  fun drain(context: Context): List<String> {
    val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
    val list = JSONArray(prefs.getString(KEY, "[]"))
    prefs.edit().putString(KEY, "[]").commit()
    return (0 until list.length()).map { list.getString(it) }
  }

  @Volatile
  var listener: ((String) -> Unit)? = null
}
