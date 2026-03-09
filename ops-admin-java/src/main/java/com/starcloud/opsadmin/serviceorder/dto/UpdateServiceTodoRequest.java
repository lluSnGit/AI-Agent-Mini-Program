package com.starcloud.opsadmin.serviceorder.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public class UpdateServiceTodoRequest {

  @NotBlank
  @Pattern(regexp = "pending|processing|completed")
  private String status;

  private String assignedTo;
  private String processedNote;

  public String getStatus() {
    return status;
  }

  public void setStatus(String status) {
    this.status = status;
  }

  public String getAssignedTo() {
    return assignedTo;
  }

  public void setAssignedTo(String assignedTo) {
    this.assignedTo = assignedTo;
  }

  public String getProcessedNote() {
    return processedNote;
  }

  public void setProcessedNote(String processedNote) {
    this.processedNote = processedNote;
  }
}
