package com.medical.ocr;

import com.medical.ocr.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class OcrScannerApplication {

    public static void main(String[] args) {
        SpringApplication.run(OcrScannerApplication.class, args);
    }
}
