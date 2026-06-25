package com.cmms.controller;

import com.cmms.model.*;
import com.cmms.repository.*;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.*;
import jakarta.servlet.http.HttpServletResponse;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final AssetRepository assetRepository;
    private final WorkOrderRepository workOrderRepository;

    public ReportController(AssetRepository assetRepository, WorkOrderRepository workOrderRepository) {
        this.assetRepository = assetRepository;
        this.workOrderRepository = workOrderRepository;
    }

    @GetMapping("/assets/pdf")
    public void exportAssetsToPDF(@RequestParam Long organizationId, HttpServletResponse response) throws IOException {
        response.setContentType("application/pdf");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=assets-report.pdf");

        List<Asset> assets = assetRepository.findByOrganizationId(organizationId);

        try (Document document = new Document(PageSize.A4)) {
            PdfWriter.getInstance(document, response.getOutputStream());
            document.open();

            // Set Title Font
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Paragraph title = new Paragraph("CMMS Asset Inventory Report", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(20);
            document.add(title);

            // Create Table
            PdfPTable table = new PdfPTable(6);
            table.setWidthPercentage(100f);
            table.setWidths(new float[]{2f, 3f, 2.5f, 2.5f, 2.5f, 2.5f});

            // Set Header Styling
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10);
            String[] headers = {"Asset Tag", "Asset Name", "Category", "Location", "Value", "Status"};

            for (String header : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
                cell.setBackgroundColor(new java.awt.Color(224, 224, 224));
                cell.setPadding(6);
                table.addCell(cell);
            }

            // Write Row Details
            Font cellFont = FontFactory.getFont(FontFactory.HELVETICA, 9);
            for (Asset asset : assets) {
                table.addCell(new Phrase(asset.getAssetNumber(), cellFont));
                table.addCell(new Phrase(asset.getName(), cellFont));
                table.addCell(new Phrase(asset.getCategory(), cellFont));
                table.addCell(new Phrase(asset.getLocation(), cellFont));
                table.addCell(new Phrase(asset.getAssetValue() != null ? "$" + asset.getAssetValue().toString() : "-", cellFont));
                table.addCell(new Phrase(asset.getStatus(), cellFont));
            }

            document.add(table);
        }
    }

    @GetMapping("/work-orders/excel")
    public void exportWorkOrdersToExcel(@RequestParam Long organizationId, HttpServletResponse response) throws IOException {
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=work-orders.xlsx");

        List<WorkOrder> workOrders = workOrderRepository.findByOrganizationId(organizationId);

        try (Workbook workbook = new XSSFWorkbook()) {
            org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("Work Orders");

            // Header Style
            org.apache.poi.ss.usermodel.Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            CellStyle headerCellStyle = workbook.createCellStyle();
            headerCellStyle.setFont(headerFont);
            headerCellStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerCellStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Columns
            String[] columns = {"WO Number", "Equipment", "Priority", "Description", "Status", "Technician", "Cost", "Created Date"};

            Row headerRow = sheet.createRow(0);
            for (int col = 0; col < columns.length; col++) {
                Cell cell = headerRow.createCell(col);
                cell.setCellValue(columns[col]);
                cell.setCellStyle(headerCellStyle);
            }

            // Fill rows
            int rowIdx = 1;
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");
            for (WorkOrder wo : workOrders) {
                Row row = sheet.createRow(rowIdx++);

                row.createCell(0).setCellValue(wo.getWorkOrderNumber());
                row.createCell(1).setCellValue(wo.getAsset().getName());
                row.createCell(2).setCellValue(wo.getPriority());
                row.createCell(3).setCellValue(wo.getDescription().length() > 50 ? wo.getDescription().substring(0, 47) + "..." : wo.getDescription());
                row.createCell(4).setCellValue(wo.getStatus());
                row.createCell(5).setCellValue(wo.getTechnician() != null ? wo.getTechnician().getFullName() : "Unassigned");
                
                Cell costCell = row.createCell(6);
                costCell.setCellValue(wo.getTotalCost() != null ? wo.getTotalCost().doubleValue() : 0.0);
                
                row.createCell(7).setCellValue(wo.getCreatedAt().format(formatter));
            }

            // Auto-size columns
            for (int i = 0; i < columns.length; i++) {
                sheet.autoSizeColumn(i);
            }

            workbook.write(response.getOutputStream());
        }
    }
}
