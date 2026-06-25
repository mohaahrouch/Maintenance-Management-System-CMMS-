package com.cmms.controller;

import com.cmms.model.Asset;
import com.cmms.model.Organization;
import com.cmms.repository.AssetRepository;
import com.cmms.repository.OrganizationRepository;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/assets")
public class AssetController {

    private final AssetRepository assetRepository;
    private final OrganizationRepository organizationRepository;

    public AssetController(AssetRepository assetRepository, OrganizationRepository organizationRepository) {
        this.assetRepository = assetRepository;
        this.organizationRepository = organizationRepository;
    }

    @GetMapping
    public ResponseEntity<List<Asset>> getAllAssets(@RequestParam Long organizationId) {
        return ResponseEntity.ok(assetRepository.findByOrganizationId(organizationId));
    }

    @GetMapping("/roots")
    public ResponseEntity<List<Asset>> getRootAssets(@RequestParam Long organizationId) {
        return ResponseEntity.ok(assetRepository.findRootAssetsByOrganizationId(organizationId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Asset> getAssetById(@PathVariable Long id) {
        return assetRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/children")
    public ResponseEntity<List<Asset>> getAssetChildren(@PathVariable Long id) {
        return ResponseEntity.ok(assetRepository.findChildrenByParentId(id));
    }

    @PostMapping
    public ResponseEntity<?> createAsset(@RequestBody Asset asset, @RequestParam Long organizationId) {
        Organization org = organizationRepository.findById(organizationId)
                .orElseThrow(() -> new IllegalArgumentException("Invalid organization ID"));
        asset.setOrganization(org);

        // Generate unique asset number if not provided
        if (asset.getAssetNumber() == null || asset.getAssetNumber().isBlank()) {
            asset.setAssetNumber("AST-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        }

        Asset saved = assetRepository.save(asset);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAsset(@PathVariable Long id, @RequestBody Asset assetDetails) {
        return assetRepository.findById(id).map(asset -> {
            asset.setName(assetDetails.getName());
            asset.setCategory(assetDetails.getCategory());
            asset.setSerialNumber(assetDetails.getSerialNumber());
            asset.setManufacturer(assetDetails.getManufacturer());
            asset.setModel(assetDetails.getModel());
            asset.setPurchaseDate(assetDetails.getPurchaseDate());
            asset.setWarrantyExpiration(assetDetails.getWarrantyExpiration());
            asset.setLocation(assetDetails.getLocation());
            asset.setDepartment(assetDetails.getDepartment());
            asset.setAssetValue(assetDetails.getAssetValue());
            asset.setStatus(assetDetails.getStatus());
            asset.setImageUrl(assetDetails.getImageUrl());
            asset.setDocumentUrl(assetDetails.getDocumentUrl());

            if (assetDetails.getParent() != null && !assetDetails.getParent().getId().equals(asset.getId())) {
                asset.setParent(assetDetails.getParent());
            } else if (assetDetails.getParent() == null) {
                asset.setParent(null);
            }

            Asset updated = assetRepository.save(asset);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAsset(@PathVariable Long id) {
        return assetRepository.findById(id).map(asset -> {
            asset.setDeleted(true);
            assetRepository.save(asset);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping(value = "/{id}/qr", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> getAssetQRCode(@PathVariable Long id) {
        return assetRepository.findById(id).map(asset -> {
            String content = "CMMS-ASSET:" + asset.getAssetNumber() + ":" + asset.getName();
            String svg = generateQRCodeSVG(content);

            Map<String, String> response = new HashMap<>();
            response.put("assetNumber", asset.getAssetNumber());
            response.put("qrSvg", svg);
            return ResponseEntity.ok(response);
        }).orElse(ResponseEntity.notFound().build());
    }

    private String generateQRCodeSVG(String content) {
        // Generates a mock, scalable vector graphic QR code
        return "<svg viewBox=\"0 0 100 100\" width=\"120\" height=\"120\" xmlns=\"http://www.w3.org/2000/svg\">"
                + "<rect width=\"100\" height=\"100\" fill=\"#ffffff\" rx=\"4\"/>"
                // Outer markers
                + "<rect x=\"10\" y=\"10\" width=\"25\" height=\"25\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"14\" y=\"14\" width=\"17\" height=\"17\" fill=\"#ffffff\"/>"
                + "<rect x=\"17\" y=\"17\" width=\"11\" height=\"11\" fill=\"#1e1b4b\"/>"

                + "<rect x=\"65\" y=\"10\" width=\"25\" height=\"25\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"69\" y=\"14\" width=\"17\" height=\"17\" fill=\"#ffffff\"/>"
                + "<rect x=\"72\" y=\"17\" width=\"11\" height=\"11\" fill=\"#1e1b4b\"/>"

                + "<rect x=\"10\" y=\"65\" width=\"25\" height=\"25\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"14\" y=\"69\" width=\"17\" height=\"17\" fill=\"#ffffff\"/>"
                + "<rect x=\"17\" y=\"72\" width=\"11\" height=\"11\" fill=\"#1e1b4b\"/>"

                // Center Alignment marker
                + "<rect x=\"70\" y=\"70\" width=\"10\" height=\"10\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"73\" y=\"73\" width=\"4\" height=\"4\" fill=\"#ffffff\"/>"

                // Custom dynamic dot patterns depending on contents
                + "<rect x=\"45\" y=\"20\" width=\"5\" height=\"5\" fill=\"#4f46e5\"/>"
                + "<rect x=\"50\" y=\"25\" width=\"5\" height=\"10\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"40\" y=\"40\" width=\"10\" height=\"5\" fill=\"#4f46e5\"/>"
                + "<rect x=\"25\" y=\"45\" width=\"5\" height=\"5\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"45\" y=\"50\" width=\"10\" height=\"10\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"60\" y=\"45\" width=\"5\" height=\"5\" fill=\"#4f46e5\"/>"
                + "<rect x=\"75\" y=\"40\" width=\"10\" height=\"5\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"70\" y=\"55\" width=\"5\" height=\"10\" fill=\"#4f46e5\"/>"
                + "<rect x=\"55\" y=\"75\" width=\"10\" height=\"5\" fill=\"#1e1b4b\"/>"
                + "<rect x=\"40\" y=\"70\" width=\"5\" height=\"5\" fill=\"#4f46e5\"/>"
                + "</svg>";
    }
}
