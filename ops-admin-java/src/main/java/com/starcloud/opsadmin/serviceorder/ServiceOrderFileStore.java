package com.starcloud.opsadmin.serviceorder;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.starcloud.opsadmin.serviceorder.model.ServiceOrderRecord;
import com.starcloud.opsadmin.serviceorder.model.ServiceTodoRecord;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
public class ServiceOrderFileStore {

  private static final TypeReference<List<ServiceOrderRecord>> ORDER_LIST_TYPE = new TypeReference<>() { };
  private static final TypeReference<List<ServiceTodoRecord>> TODO_LIST_TYPE = new TypeReference<>() { };

  private final ObjectMapper objectMapper;
  private final Path ordersFile;
  private final Path todosFile;

  public ServiceOrderFileStore(
      ObjectMapper objectMapper,
      ServiceOrderStorageProperties properties
  ) {
    this.objectMapper = objectMapper;
    Path root = Path.of(properties.getStorageDir()).toAbsolutePath().normalize();
    this.ordersFile = root.resolve("orders.json");
    this.todosFile = root.resolve("todos.json");
    ensureStorageExists();
  }

  public synchronized void upsertOrder(ServiceOrderRecord order) {
    List<ServiceOrderRecord> orders = loadOrders();
    orders.removeIf(item -> item.getId().equals(order.getId()));
    orders.add(order);
    orders.sort(Comparator.comparingLong(ServiceOrderRecord::getPaidAt).reversed());
    writeJson(ordersFile, orders);
  }

  public synchronized void upsertTodo(ServiceTodoRecord todo) {
    List<ServiceTodoRecord> todos = loadTodos();
    todos.removeIf(item -> item.getId().equals(todo.getId()));
    todos.add(todo);
    todos.sort(Comparator.comparingLong(ServiceTodoRecord::getCreatedAt).reversed());
    writeJson(todosFile, todos);
  }

  public synchronized List<ServiceOrderRecord> loadOrders() {
    return readJsonList(ordersFile, ORDER_LIST_TYPE);
  }

  public synchronized List<ServiceTodoRecord> loadTodos() {
    return readJsonList(todosFile, TODO_LIST_TYPE);
  }

  public synchronized ServiceOrderRecord findOrderById(String orderId) {
    return loadOrders().stream()
        .filter(item -> item.getId().equals(orderId))
        .findFirst()
        .orElse(null);
  }

  public synchronized ServiceOrderRecord findOrderByOrderNo(String orderNo) {
    return loadOrders().stream()
        .filter(item -> item.getOrderNo().equals(orderNo))
        .findFirst()
        .orElse(null);
  }

  public synchronized ServiceTodoRecord findTodoById(String todoId) {
    return loadTodos().stream()
        .filter(item -> item.getId().equals(todoId))
        .findFirst()
        .orElse(null);
  }

  public synchronized ServiceTodoRecord findTodoByOrderId(String orderId) {
    return loadTodos().stream()
        .filter(item -> item.getOrderId().equals(orderId))
        .findFirst()
        .orElse(null);
  }

  private void ensureStorageExists() {
    try {
      Files.createDirectories(ordersFile.getParent());
      if (!Files.exists(ordersFile)) {
        writeJson(ordersFile, List.of());
      }
      if (!Files.exists(todosFile)) {
        writeJson(todosFile, List.of());
      }
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "failed to initialize service order storage", exception);
    }
  }

  private <T> List<T> readJsonList(Path file, TypeReference<List<T>> type) {
    try (InputStream inputStream = Files.newInputStream(file)) {
      List<T> loaded = objectMapper.readValue(inputStream, type);
      return loaded == null ? new ArrayList<>() : new ArrayList<>(loaded);
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "failed to read service order storage", exception);
    }
  }

  private void writeJson(Path file, Object value) {
    try (OutputStream outputStream = Files.newOutputStream(file)) {
      objectMapper.writerWithDefaultPrettyPrinter().writeValue(outputStream, value);
    } catch (IOException exception) {
      throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "failed to write service order storage", exception);
    }
  }
}
