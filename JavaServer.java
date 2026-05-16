import com.sun.net.httpserver.HttpServer;
import java.nio.file.Paths;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class JavaServer {
  private static final int PORT = 3000;
  private static final String API_PATH = "/api/chat";
  public static void main(String[] args) throws Exception {
    HttpServer server = HttpServer.create(new java.net.InetSocketAddress("0.0.0.0", PORT), 0);
    server.createContext(API_PATH, new ChatHandler());
    server.createContext("/", new StaticHandler(Paths.get("dist")));

    ExecutorService executor = Executors.newFixedThreadPool(8);
    server.setExecutor(executor);

    server.start();
    System.out.println("Java server running at http://localhost:" + PORT);
  }
  }

