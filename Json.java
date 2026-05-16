import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class Json {
  private Json() {}

  public static Object parse(String input) {
    if (input == null) return null;
    Parser parser = new Parser(input);
    return parser.parseValue();
  }

  public static String stringify(Object value) {
    StringBuilder sb = new StringBuilder();
    writeValue(sb, value);
    return sb.toString();
  }

  private static void writeValue(StringBuilder sb, Object value) {
    if (value == null) {
      sb.append("null");
      return;
    }
    if (value instanceof String) {
      sb.append('"').append(Util.escapeJson((String) value)).append('"');
      return;
    }
    if (value instanceof Number || value instanceof Boolean) {
      sb.append(value);
      return;
    }
    if (value instanceof Map) {
      @SuppressWarnings("unchecked")
      Map<String, Object> map = (Map<String, Object>) value;
      sb.append('{');
      boolean first = true;
      for (Map.Entry<String, Object> entry : map.entrySet()) {
        if (!first) sb.append(',');
        first = false;
        sb.append('"').append(Util.escapeJson(entry.getKey())).append('"').append(':');
        writeValue(sb, entry.getValue());
      }
      sb.append('}');
      return;
    }
    if (value instanceof List) {
      @SuppressWarnings("unchecked")
      List<Object> list = (List<Object>) value;
      sb.append('[');
      for (int i = 0; i < list.size(); i++) {
        if (i > 0) sb.append(',');
        writeValue(sb, list.get(i));
      }
      sb.append(']');
      return;
    }
    sb.append('"').append(Util.escapeJson(String.valueOf(value))).append('"');
  }

  private static final class Parser {
    private final String input;
    private int index;

    Parser(String input) {
      this.input = input.trim();
    }

    Object parseValue() {
      skipWhitespace();
      if (index >= input.length()) return null;
      char c = input.charAt(index);
      if (c == '{') return parseObject();
      if (c == '[') return parseArray();
      if (c == '"') return parseString();
      if (c == 't' || c == 'f') return parseBoolean();
      if (c == 'n') return parseNull();
      return parseNumber();
    }

    private Map<String, Object> parseObject() {
      Map<String, Object> map = new LinkedHashMap<>();
      index++;
      skipWhitespace();
      if (peek('}')) {
        index++;
        return map;
      }
      while (true) {
        skipWhitespace();
        String key = parseString();
        skipWhitespace();
        expect(':');
        Object value = parseValue();
        map.put(key, value);
        skipWhitespace();
        if (peek('}')) {
          index++;
          break;
        }
        expect(',');
      }
      return map;
    }

    private List<Object> parseArray() {
      List<Object> list = new ArrayList<>();
      index++;
      skipWhitespace();
      if (peek(']')) {
        index++;
        return list;
      }
      while (true) {
        Object value = parseValue();
        list.add(value);
        skipWhitespace();
        if (peek(']')) {
          index++;
          break;
        }
        expect(',');
      }
      return list;
    }

    private String parseString() {
      expect('"');
      StringBuilder sb = new StringBuilder();
      while (index < input.length()) {
        char c = input.charAt(index++);
        if (c == '"') break;
        if (c == '\\') {
          if (index >= input.length()) break;
          char esc = input.charAt(index++);
          switch (esc) {
            case '"': sb.append('"'); break;
            case '\\': sb.append('\\'); break;
            case '/': sb.append('/'); break;
            case 'b': sb.append('\b'); break;
            case 'f': sb.append('\f'); break;
            case 'n': sb.append('\n'); break;
            case 'r': sb.append('\r'); break;
            case 't': sb.append('\t'); break;
            case 'u':
              String hex = input.substring(index, Math.min(index + 4, input.length()));
              if (hex.length() == 4) {
                sb.append((char) Integer.parseInt(hex, 16));
                index += 4;
              }
              break;
            default:
              sb.append(esc);
          }
        } else {
          sb.append(c);
        }
      }
      return sb.toString();
    }

    private Boolean parseBoolean() {
      if (input.startsWith("true", index)) {
        index += 4;
        return true;
      }
      if (input.startsWith("false", index)) {
        index += 5;
        return false;
      }
      return false;
    }

    private Object parseNull() {
      if (input.startsWith("null", index)) {
        index += 4;
      }
      return null;
    }

    private Number parseNumber() {
      int start = index;
      while (index < input.length()) {
        char c = input.charAt(index);
        if ((c >= '0' && c <= '9') || c == '-' || c == '+' || c == '.' || c == 'e' || c == 'E') {
          index++;
        } else {
          break;
        }
      }
      String raw = input.substring(start, index);
      if (raw.contains(".") || raw.contains("e") || raw.contains("E")) {
        try {
          return Double.parseDouble(raw);
        } catch (NumberFormatException ex) {
          return 0;
        }
      }
      try {
        return Long.parseLong(raw);
      } catch (NumberFormatException ex) {
        return 0;
      }
    }

    private void skipWhitespace() {
      while (index < input.length()) {
        char c = input.charAt(index);
        if (c == ' ' || c == '\n' || c == '\r' || c == '\t') {
          index++;
        } else {
          break;
        }
      }
    }

    private boolean peek(char c) {
      return index < input.length() && input.charAt(index) == c;
    }

    private void expect(char c) {
      if (index < input.length() && input.charAt(index) == c) {
        index++;
      }
    }
  }
}
