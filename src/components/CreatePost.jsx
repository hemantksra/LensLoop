import { useState } from "react";

// Target maximum compressed image size (~400 KB) so localStorage stays healthy.
const MAX_IMAGE_BYTES = 400 * 1024;
const MAX_IMAGE_DIMENSION = 1200;

// Estimates the decoded binary byte size of a base64 Data URL.
function getDataUrlByteSize(dataUrl) {
  const base64Part = dataUrl.split(",")[1] || "";
  return Math.ceil((base64Part.length * 3) / 4);
}

// Resizes and compresses an uploaded image file using the HTML Canvas API.
// Returns a Promise that resolves to a JPEG Data URL under ~400 KB.
function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error("Could not read the selected image file."));
    };

    reader.onload = (event) => {
      const img = new Image();

      img.onerror = () => {
        reject(new Error("The selected file is not a valid image."));
      };

      img.onload = () => {
        // Calculate new width and height while keeping the original aspect ratio.
        let width = img.width;
        let height = img.height;

        if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
          if (width >= height) {
            height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
            width = MAX_IMAGE_DIMENSION;
          } else {
            width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
            height = MAX_IMAGE_DIMENSION;
          }
        }

        // Draw the resized image onto an off-screen canvas.
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Canvas is not supported in this browser."));
          return;
        }

        // Fill white background before drawing in case the image has transparency.
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, width, height);
        context.drawImage(img, 0, 0, width, height);

        // Try JPEG quality steps from 0.85 down to 0.45 until under 400 KB.
        let quality = 0.85;
        let compressedDataUrl = canvas.toDataURL("image/jpeg", quality);

        while (
          getDataUrlByteSize(compressedDataUrl) > MAX_IMAGE_BYTES &&
          quality > 0.45
        ) {
          quality -= 0.1;
          compressedDataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        // If the image is still above 400 KB, scale dimensions down once more.
        if (getDataUrlByteSize(compressedDataUrl) > MAX_IMAGE_BYTES) {
          const scale = 0.7;
          canvas.width = Math.round(width * scale);
          canvas.height = Math.round(height * scale);
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(img, 0, 0, canvas.width, canvas.height);
          compressedDataUrl = canvas.toDataURL("image/jpeg", 0.65);
        }

        if (getDataUrlByteSize(compressedDataUrl) > MAX_IMAGE_BYTES) {
          reject(
            new Error(
              "Image is still larger than 400 KB after compression. Please choose a smaller photo."
            )
          );
          return;
        }

        resolve(compressedDataUrl);
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

// This component lets logged-in users upload, preview, caption, and publish a photograph.
function CreatePost({ onPublish, onCancel }) {
  // State for the compressed image preview, caption text, and status messages.
  const [imageData, setImageData] = useState("");
  const [caption, setCaption] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // Handles file selection, validates image type, and runs Canvas compression.
  async function handleImageChange(event) {
    const selectedFile = event.target.files[0];
    setErrorMessage("");

    if (!selectedFile) {
      setImageData("");
      return;
    }

    // Accept image files only.
    if (!selectedFile.type.startsWith("image/")) {
      setImageData("");
      setErrorMessage("Please select a valid image file (JPG, PNG, WebP, etc.).");
      return;
    }

    setIsProcessing(true);
    try {
      const compressed = await compressImageFile(selectedFile);
      setImageData(compressed);
    } catch (error) {
      setImageData("");
      setErrorMessage(error.message);
    } finally {
      setIsProcessing(false);
    }
  }

  // Handles publishing and displays any storage error returned by the parent component.
  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    if (!imageData) {
      setErrorMessage("Please upload a photograph before publishing.");
      return;
    }

    setIsPublishing(true);
    try {
      const result = await onPublish({
        imageData,
        caption: caption.trim(),
      });

      if (result && !result.success) {
        setErrorMessage(result.error);
      }
    } catch (error) {
      setErrorMessage(error.message || "Could not publish the photograph.");
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <section className="create-post-card">
      <h2 className="section-title">Create New Post</h2>
      <p className="section-subtitle">
        Upload a photograph from your device and share the story behind it.
      </p>

      {/* Error message for invalid files, size limits, or storage quota errors */}
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      <form className="create-post-form" onSubmit={handleSubmit}>
        {/* Image file input */}
        <div className="form-group">
          <label htmlFor="post-image-input">Select Photograph</label>
          <input
            id="post-image-input"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
          />
          <span className="helper-text">
            Images are automatically resized and compressed to under 400 KB.
          </span>
        </div>

        {/* Live preview area before publishing */}
        {isProcessing ? (
          <div className="preview-placeholder">Processing photograph...</div>
        ) : imageData ? (
          <div className="preview-wrapper">
            <img
              src={imageData}
              alt="Selected photograph preview"
              className="preview-image"
            />
          </div>
        ) : (
          <div className="preview-placeholder">
            Your photograph preview will appear here.
          </div>
        )}

        {/* Caption text area */}
        <div className="form-group">
          <label htmlFor="post-caption">Caption</label>
          <textarea
            id="post-caption"
            rows="3"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Write a caption for your photograph..."
          />
        </div>

        {/* Publish and Cancel actions */}
        <div className="form-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="primary-button"
            disabled={isProcessing || isPublishing || !imageData}
          >
            {isPublishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreatePost;
