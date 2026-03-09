package com.starcloud.opsadmin.homepage.model;

public class HomepageTheme {

  private String primaryColor;
  private String bgColor;
  private String textColor;
  private String textSecondary;
  private String borderColor;
  private int cardRadiusRpx;
  private int cardPaddingRpx;

  public String getPrimaryColor() {
    return primaryColor;
  }

  public void setPrimaryColor(String primaryColor) {
    this.primaryColor = primaryColor;
  }

  public String getBgColor() {
    return bgColor;
  }

  public void setBgColor(String bgColor) {
    this.bgColor = bgColor;
  }

  public String getTextColor() {
    return textColor;
  }

  public void setTextColor(String textColor) {
    this.textColor = textColor;
  }

  public String getTextSecondary() {
    return textSecondary;
  }

  public void setTextSecondary(String textSecondary) {
    this.textSecondary = textSecondary;
  }

  public String getBorderColor() {
    return borderColor;
  }

  public void setBorderColor(String borderColor) {
    this.borderColor = borderColor;
  }

  public int getCardRadiusRpx() {
    return cardRadiusRpx;
  }

  public void setCardRadiusRpx(int cardRadiusRpx) {
    this.cardRadiusRpx = cardRadiusRpx;
  }

  public int getCardPaddingRpx() {
    return cardPaddingRpx;
  }

  public void setCardPaddingRpx(int cardPaddingRpx) {
    this.cardPaddingRpx = cardPaddingRpx;
  }
}
