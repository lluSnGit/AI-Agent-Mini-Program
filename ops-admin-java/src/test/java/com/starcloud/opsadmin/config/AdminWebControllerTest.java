package com.starcloud.opsadmin.config;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(AdminWebController.class)
@Import(AdminWebControllerTest.TestConfig.class)
class AdminWebControllerTest {

  @Autowired
  private MockMvc mockMvc;

  @Test
  void indexServesAdminHomepage() throws Exception {
    mockMvc.perform(get("/ops-admin/"))
        .andExpect(status().isOk())
        .andExpect(content().contentTypeCompatibleWith("text/html"));
  }

  @Test
  void ordersServesOrderManagementPage() throws Exception {
    mockMvc.perform(get("/ops-admin/orders"))
        .andExpect(status().isOk())
        .andExpect(content().contentTypeCompatibleWith("text/html"));
  }

  @TestConfiguration
  static class TestConfig {

    @Bean
    AdminWebProperties adminWebProperties() {
      AdminWebProperties properties = new AdminWebProperties();
      properties.setDistPath("../ops-admin-web/dist");
      return properties;
    }
  }
}
