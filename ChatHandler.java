import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ChatHandler implements HttpHandler {
  private static final String MODEL = "gemini-3.1-pro-preview";

  private final HttpClient client = HttpClient.newBuilder()
    .connectTimeout(Duration.ofSeconds(20))
    .build();

  @Override
  public void handle(HttpExchange exchange) throws IOException {
    if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
      Util.sendJson(exchange, 405, "{\"error\":\"Method not allowed\"}");
      return;
    }

    String apiKey = System.getenv("GEMINI_API_KEY");
    if (apiKey == null || apiKey.isBlank()) {
      Util.sendJson(exchange, 500, "{\"error\":\"API key is not configured.\"}");
      return;
    }

    String body = Util.readBody(exchange.getRequestBody());
    Object parsed = Json.parse(body);
    if (!(parsed instanceof Map)) {
      Util.sendJson(exchange, 400, "{\"error\":\"Invalid JSON body.\"}");
      return;
    }

    @SuppressWarnings("unchecked")
    Map<String, Object> payload = (Map<String, Object>) parsed;
    String prompt = Util.asString(payload.get("prompt"));
    List<String> history = Util.asStringList(payload.get("history"));
    Map<String, Object> userData = Util.asMap(payload.get("userData"));

    if (prompt == null || prompt.isBlank()) {
      Util.sendJson(exchange, 400, "{\"error\":\"Prompt is required.\"}");
      return;
    }

    String systemInstruction = buildSystemInstruction(userData);
    String requestJson = buildGeminiRequest(prompt, history, systemInstruction);

    try {
      URI uri = URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent?key=" + apiKey);
      HttpRequest request = HttpRequest.newBuilder(uri)
        .header("Content-Type", "application/json")
        .header("User-Agent", "aistudio-build")
        .POST(HttpRequest.BodyPublishers.ofString(requestJson))
        .build();

      HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
      if (response.statusCode() < 200 || response.statusCode() >= 300) {
        Util.sendJson(exchange, 500, "{\"error\":\"Gemini API error: " + Util.escapeJson(response.body()) + "\"}");
        return;
      }

      String text = extractGeminiText(response.body());
      if (text == null) {
        Util.sendJson(exchange, 500, "{\"error\":\"Gemini API response missing text.\"}");
        return;
      }

      Util.sendJson(exchange, 200, "{\"text\":\"" + Util.escapeJson(text) + "\"}");
    } catch (Exception ex) {
      Util.sendJson(exchange, 500, "{\"error\":\"" + Util.escapeJson(ex.getMessage()) + "\"}");
    }
  }

  private static String buildSystemInstruction(Map<String, Object> userData) {
    String primaryCurrency = Util.stringOrDefault(userData.get("primaryCurrency"), "USD");
    String totalIncome = Util.stringOrDefault(userData.get("totalIncome"), "0");
    String totalExpenses = Util.stringOrDefault(userData.get("totalExpenses"), "0");
    String remainingBalance = Util.stringOrDefault(userData.get("remainingBalance"), "0");
    String healthScore = Util.stringOrDefault(userData.get("healthScore"), "0");
    String budgetProgress = Util.stringOrDefault(userData.get("budgetProgress"), "[]");
    String transactions = Util.stringOrDefault(userData.get("transactions"), "[]");

    return "You are a helpful, professional AI financial advisor named FinSight.\n"
      + "Your goal is to help users improve financial literacy, manage personal finances, track expenses, and create budgets.\n"
      + "You have access to the user's current financial data:\n"
      + "Primary Currency: " + primaryCurrency + "\n"
      + "Income: " + totalIncome + "\n"
      + "Expenses: " + totalExpenses + "\n"
      + "Balance: " + remainingBalance + "\n"
      + "Financial Health Score: " + healthScore + "/100\n"
      + "Budget Progress (current month): " + budgetProgress + "\n"
      + "Recent transactions: " + transactions + "\n\n"
      + "Provide concise, practical, and empathetic advice. Use Markdown formatting.";
  }

  private static String buildGeminiRequest(String prompt, List<String> history, String systemInstruction) {
    List<Map<String, Object>> contents = new ArrayList<>();
    for (String msg : history) {
      if (msg == null || msg.isBlank()) continue;
      contents.add(contentFromText(msg));
    }
    contents.add(contentFromText(prompt));

    Map<String, Object> root = new LinkedHashMap<>();
    root.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))));
    root.put("contents", contents);
    root.put("generationConfig", Map.of("temperature", 0.7));

    return Json.stringify(root);
  }

  private static Map<String, Object> contentFromText(String text) {
    return Map.of(
      "role", "user",
      "parts", List.of(Map.of("text", text))
    );
  }

  private static String extractGeminiText(String json) {
    Object parsed = Json.parse(json);
    if (!(parsed instanceof Map)) return null;
    @SuppressWarnings("unchecked")
    Map<String, Object> root = (Map<String, Object>) parsed;
    Object candidatesObj = root.get("candidates");
    if (!(candidatesObj instanceof List)) return null;
    List<?> candidates = (List<?>) candidatesObj;
    if (candidates.isEmpty()) return null;
    Object first = candidates.get(0);
    if (!(first instanceof Map)) return null;
    Object contentObj = ((Map<?, ?>) first).get("content");
    if (!(contentObj instanceof Map)) return null;
    Object partsObj = ((Map<?, ?>) contentObj).get("parts");
    if (!(partsObj instanceof List)) return null;
    List<?> parts = (List<?>) partsObj;
    if (parts.isEmpty()) return null;
    Object part0 = parts.get(0);
    if (!(part0 instanceof Map)) return null;
    Object text = ((Map<?, ?>) part0).get("text");
    return text == null ? null : String.valueOf(text);
  }
}
