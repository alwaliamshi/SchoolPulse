import { useRef, useState } from "react";
import { Upload, ImagePlus } from "lucide-react";

type Props = {
  title: string;
  accept?: string;
};

export default function MediaUploader({
  title,
  accept = "image/*",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);

  const openPicker = () => {
    inputRef.current?.click();
  };

  const onFileSelected = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (file.type.startsWith("image")) {
      const url = URL.createObjectURL(file);
      setPreview(url);
    }
  };

  return (
    <div className="media-uploader">

      <h3>{title}</h3>

      <div
        className="upload-box"
        onClick={openPicker}
      >
        {preview ? (
          <img src={preview} alt="Preview" />
        ) : (
          <>
            <ImagePlus size={50} />

            <p>Click to Upload</p>

            <small>
              JPG • PNG • WEBP
            </small>
          </>
        )}
      </div>

      <button
        className="button primary"
        onClick={openPicker}
      >
        <Upload size={18} />

        Upload Image
      </button>

      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        onChange={onFileSelected}
      />

    </div>
  );
}