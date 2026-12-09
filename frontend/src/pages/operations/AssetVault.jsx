import React, { useEffect, useRef, useState } from "react";

import {
  getAssets,
  createAsset,
  assignAsset,
  returnAsset,
  uploadEmployeeDocument
} from "../../services/operationalService";

import "./Operations.css";

export default function AssetVault() {
  const [assets, setAssets] = useState([]);

  const [assetName, setAssetName] = useState("");
  const [assetType, setAssetType] = useState("Laptop");
  const [serialNumber, setSerialNumber] = useState("");

  const [documentFile, setDocumentFile] = useState(null);
  const [documentEmployee, setDocumentEmployee] = useState("");
  const [documentType, setDocumentType] = useState("Offer Letter");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);

  // LOAD ASSETS
  const loadAssets = async () => {
    try {
      const response = await getAssets();

      setAssets(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load assets"
      );
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  // CREATE ASSET
  const handleCreate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!assetName.trim() || !serialNumber.trim()) {
      setError("Please enter asset name and serial number");
      return;
    }

    try {
      setLoading(true);

      await createAsset({
        assetName: assetName.trim(),
        assetType,
        serialNumber: serialNumber.trim()
      });

      setAssetName("");
      setSerialNumber("");

      await loadAssets();

      setSuccess("Asset created successfully");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create asset"
      );
    } finally {
      setLoading(false);
    }
  };

  // ASSIGN ASSET
  const handleAssign = async (id) => {
    const value = window.prompt(
      "Enter employee MongoDB ID"
    );

    if (!value || !value.trim()) return;

    setError("");
    setSuccess("");

    try {
      await assignAsset(id, value.trim());

      await loadAssets();

      setSuccess("Asset assigned successfully");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to assign asset"
      );
    }
  };

  // RETURN ASSET
  const handleReturn = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to return this asset?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await returnAsset(id);

      await loadAssets();

      setSuccess("Asset returned successfully");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to return asset"
      );
    }
  };

  // DOCUMENT UPLOAD
  const handleDocumentUpload = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!documentFile || !documentEmployee.trim()) {
      setError("Select an employee and document");
      return;
    }

    const formData = new FormData();

    formData.append("document", documentFile);
    formData.append("employeeId", documentEmployee.trim());
    formData.append("documentType", documentType);

    try {
      setUploading(true);

      await uploadEmployeeDocument(formData);

      setDocumentFile(null);
      setDocumentEmployee("");

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess("Document uploaded successfully");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Document upload failed"
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="operations-page">

      <h1>IT Asset & Document Vault</h1>

      {error && (
        <p className="operations-error">{error}</p>
      )}

      {success && (
        <p className="operations-success">{success}</p>
      )}

      {/* ADD ASSET */}

      <div className="operations-card">

        <h2>Add Company Asset</h2>

        <form onSubmit={handleCreate}>

          <input
            type="text"
            placeholder="Asset name"
            value={assetName}
            onChange={(e) => setAssetName(e.target.value)}
            required
          />

          <select
            value={assetType}
            onChange={(e) => setAssetType(e.target.value)}
          >
            <option value="Laptop">Laptop</option>
            <option value="Monitor">Monitor</option>
            <option value="Keyboard">Keyboard</option>
            <option value="Mouse">Mouse</option>
            <option value="Phone">Phone</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="text"
            placeholder="Serial number"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Adding..." : "Add Asset"}
          </button>

        </form>

      </div>

      {/* ASSET LIST */}

      <div className="operations-card">

        <h2>Company Assets</h2>

        {assets.length === 0 ? (
          <p>No assets available.</p>
        ) : (
          assets.map((asset) => (

            <div className="asset-row" key={asset._id}>

              <div>
                <h3>{asset.assetName}</h3>

                <p>
                  {asset.assetType} · {asset.serialNumber}
                </p>

                <p>
                  Status: {asset.status}
                </p>

                <p>
                  Assigned: {asset.assignedTo?.name || "Not assigned"}
                </p>
              </div>

              {asset.status === "Available" && (
                <button
                  type="button"
                  onClick={() => handleAssign(asset._id)}
                >
                  Assign
                </button>
              )}

              {asset.status === "Assigned" && (
                <button
                  type="button"
                  onClick={() => handleReturn(asset._id)}
                >
                  Return
                </button>
              )}

              {(asset.status === "Repair" ||
                asset.status === "Retired") && (
                <span>{asset.status}</span>
              )}

            </div>

          ))
        )}

      </div>

      {/* EMPLOYEE DOCUMENT UPLOAD */}

      <div className="operations-card">

        <h2>Employee Document Upload</h2>

        <form onSubmit={handleDocumentUpload}>

          <input
            type="text"
            placeholder="Employee MongoDB ID"
            value={documentEmployee}
            onChange={(e) => setDocumentEmployee(e.target.value)}
            required
          />

          <select
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
          >
            <option value="Offer Letter">Offer Letter</option>
            <option value="NDA">NDA</option>
            <option value="Employment Agreement">
              Employment Agreement
            </option>
            <option value="ID Proof">ID Proof</option>
            <option value="Other">Other</option>
          </select>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) =>
              setDocumentFile(e.target.files?.[0] || null)
            }
            required
          />

          <button
            type="submit"
            disabled={uploading}
          >
            {uploading ? "Uploading..." : "Upload Document"}
          </button>

        </form>

      </div>

    </div>
  );
}