export type CategoryId =
  | 'images' | 'pdf' | 'data' | 'developer' | 'text' | 'design'
  | 'files' | 'utilities' | 'business' | 'social' | 'security' | 'media';

export interface RawToolEntry {
  id: string;
  name: string;
  description: string;
  categories: CategoryId[];
  accepts: string[];
  engine: string;
}

export const CATALOG_TOOLS: RawToolEntry[] = [
  {
    "id": "photo-editor",
    "name": "Photo Editor",
    "description": "Crop, adjust, filter, annotate and layer photos",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "screenshot-studio",
    "name": "Screenshot Studio",
    "description": "Frame screenshots with backgrounds, shadows and annotations",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "image-compress",
    "name": "Image Compressor",
    "description": "Make images smaller with a live quality preview",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-compress"
  },
  {
    "id": "image-convert",
    "name": "Image Converter",
    "description": "Convert between PNG, JPEG, WebP and AVIF",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "images-to-pdf",
    "name": "Images to PDF",
    "description": "Combine images into a single PDF",
    "categories": [
      "images",
      "pdf"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "pdf-from-images"
  },
  {
    "id": "image-resize",
    "name": "Image Resizer",
    "description": "Resize by pixels or percentage with aspect lock",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-compress"
  },
  {
    "id": "pdf-to-images",
    "name": "PDF to Images",
    "description": "Render pages to PNG, JPEG or WebP at up to 300 DPI",
    "categories": [
      "images",
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "remove-metadata",
    "name": "Remove Metadata",
    "description": "Strip EXIF and GPS data, losslessly for JPEG, PNG and WebP",
    "categories": [
      "images",
      "security"
    ],
    "accepts": [],
    "engine": "image-exif"
  },
  {
    "id": "image-crop",
    "name": "Image Cropper",
    "description": "Crop to any aspect ratio, then export",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "image-rotate",
    "name": "Image Rotator",
    "description": "Rotate, flip and straighten images",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "image-metadata",
    "name": "Image Metadata",
    "description": "Inspect EXIF, camera, GPS and dimensions",
    "categories": [
      "images",
      "security"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-exif"
  },
  {
    "id": "image-optimizer",
    "name": "Image Optimizer",
    "description": "One-click WebP optimization for the web",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-compress"
  },
  {
    "id": "batch-resize",
    "name": "Batch Resize",
    "description": "Resize dozens of images at once",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-compress"
  },
  {
    "id": "batch-convert",
    "name": "Batch Converter",
    "description": "Convert many images to one format",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "batch-compress",
    "name": "Batch Compressor",
    "description": "Compress a whole folder of images",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-compress"
  },
  {
    "id": "image-redact",
    "name": "Blur & Redact",
    "description": "Hide faces, names and numbers before sharing",
    "categories": [
      "images",
      "security"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-pixelate",
    "name": "Pixelate",
    "description": "Pixelate selected areas of an image",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-split",
    "name": "Image Splitter",
    "description": "Cut an image into a grid of tiles",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "image-combine",
    "name": "Image Combiner",
    "description": "Join images side by side or stacked",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "contact-sheet",
    "name": "Contact Sheet",
    "description": "Lay out many images in a captioned grid",
    "categories": [
      "images",
      "files"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "color-extractor",
    "name": "Color Extractor",
    "description": "Pull the dominant colors out of an image",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-palette"
  },
  {
    "id": "image-palette",
    "name": "Palette from Image",
    "description": "Turn a photo into a CSS-ready palette",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-palette"
  },
  {
    "id": "image-dimensions",
    "name": "Image Dimensions",
    "description": "Width, height, aspect ratio and megapixels",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-exif"
  },
  {
    "id": "image-compare",
    "name": "Image Compare",
    "description": "Compare two images with a slider or difference view",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "image-watermark",
    "name": "Image Watermark",
    "description": "Stamp text across one or many images",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-watermark-remover",
    "name": "Remove Watermark from Image",
    "description": "Paint over a watermark, logo or object and fill it from the surrounding pixels",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-filters",
    "name": "Image Filters",
    "description": "Apply film looks like Noir, Warm and Matte",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-effects",
    "name": "Image Effects",
    "description": "21 effects: duotone, halftone, sketch, emboss, edges, posterize and more",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "grayscale-image",
    "name": "Grayscale Image",
    "description": "Convert a photo to black and white",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "sepia-filter",
    "name": "Sepia Filter",
    "description": "Warm vintage brown tones",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "invert-image",
    "name": "Invert Colors",
    "description": "Negative of an image",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "duotone-generator",
    "name": "Duotone Effect",
    "description": "Map shadows and highlights to two colors",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "posterize-image",
    "name": "Posterize Image",
    "description": "Reduce to a few color levels",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "threshold-image",
    "name": "Black & White Threshold",
    "description": "Pure black and white, adjustable cutoff",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "emboss-image",
    "name": "Emboss Effect",
    "description": "Raised relief look",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "edge-detection",
    "name": "Edge Detection",
    "description": "Sobel edges: outlines of an image",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "photo-to-sketch",
    "name": "Photo to Pencil Sketch",
    "description": "Turn a photo into a pencil drawing",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "halftone-generator",
    "name": "Halftone Generator",
    "description": "Comic-style dot screens",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "pixel-art-maker",
    "name": "Pixelate Image",
    "description": "Blocky pixel-art look for the whole image",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "colorize-image",
    "name": "Colorize Image",
    "description": "Tint a whole image with one color",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "vignette-effect",
    "name": "Vignette",
    "description": "Darken the edges to focus attention",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "film-grain",
    "name": "Film Grain",
    "description": "Add analog grain and noise",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "blur-image",
    "name": "Blur Image",
    "description": "Blur a whole image (for backgrounds)",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "sharpen-image",
    "name": "Sharpen Image",
    "description": "Crisper detail",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "gamma-correction",
    "name": "Gamma Correction",
    "description": "Brighten or darken midtones",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "hue-shift",
    "name": "Hue Shift",
    "description": "Rotate every color around the color wheel",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "solarize-image",
    "name": "Solarize",
    "description": "Partially inverted, surreal tones",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-color-blindness",
    "name": "Color Blindness Check (Image)",
    "description": "Preview a screenshot or chart under four types of color blindness",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "image-viewer",
    "name": "Image Viewer",
    "description": "Zoom, pan and flip through images with the keyboard",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-exif"
  },
  {
    "id": "image-transform",
    "name": "Rotate, Flip & Crop (Batch)",
    "description": "Rotate, flip, crop to a ratio and frame, one image or hundreds",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "image-flip",
    "name": "Image Flipper",
    "description": "Mirror an image horizontally or vertically",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "batch-rotate",
    "name": "Batch Rotate",
    "description": "Rotate or flip many images at once",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "batch-crop",
    "name": "Batch Crop to Ratio",
    "description": "Crop many images to 1:1, 4:5, 16:9 and more",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "image-border",
    "name": "Add Border & Frame",
    "description": "Borders, padding, shadows and a background around photos",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "rounded-corners",
    "name": "Rounded Corners",
    "description": "Round the corners of any image (transparent PNG)",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "circle-crop",
    "name": "Circle Crop",
    "description": "Crop to a circle, for avatars and profile photos",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-transform"
  },
  {
    "id": "screenshot-stitch-vertical",
    "name": "Stitch Screenshots (Vertical)",
    "description": "Combine screenshots into one long image",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "screenshot-stitch-horizontal",
    "name": "Stitch Images (Side by Side)",
    "description": "Join images left to right",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "browser-mockup",
    "name": "Browser Mockup",
    "description": "Put a screenshot in a browser window",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "macos-window-frame",
    "name": "macOS Window Frame",
    "description": "Screenshot in a macOS window with traffic lights",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "windows-window-frame",
    "name": "Windows Window Frame",
    "description": "Screenshot in a Windows-style title bar",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "phone-mockup",
    "name": "Phone Mockup",
    "description": "Screenshot inside a modern phone frame",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "laptop-mockup",
    "name": "Laptop Mockup",
    "description": "Screenshot on a laptop screen",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "jpg-to-png",
    "name": "JPG to PNG",
    "description": "Convert JPG images to PNG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "heic-to-jpg",
    "name": "HEIC to JPG",
    "description": "Convert iPhone HEIC photos to JPG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "png-to-jpg",
    "name": "PNG to JPG",
    "description": "Convert PNG images to JPG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "jpg-to-webp",
    "name": "JPG to WebP",
    "description": "Convert JPG images to WebP, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "png-to-webp",
    "name": "PNG to WebP",
    "description": "Convert PNG images to WebP, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "webp-to-jpg",
    "name": "WebP to JPG",
    "description": "Convert WebP images to JPG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "webp-to-png",
    "name": "WebP to PNG",
    "description": "Convert WebP images to PNG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "avif-to-jpg",
    "name": "AVIF to JPG",
    "description": "Convert AVIF images to JPG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "avif-to-png",
    "name": "AVIF to PNG",
    "description": "Convert AVIF images to PNG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "bmp-to-png",
    "name": "BMP to PNG",
    "description": "Convert BMP images to PNG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "gif-to-png",
    "name": "GIF to PNG",
    "description": "Convert GIF images to PNG, one or many",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "gif-maker",
    "name": "GIF Maker",
    "description": "Animated GIFs from a sequence of images",
    "categories": [
      "images",
      "media"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "favicon-generator",
    "name": "Favicon Generator",
    "description": "favicon.ico, PNG favicons, Apple touch and PWA icons from a logo or letter",
    "categories": [
      "images",
      "developer",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "text-favicon",
    "name": "Letter / Emoji Favicon",
    "description": "A favicon from a letter, initials or an emoji",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "image-to-ico",
    "name": "Image to ICO",
    "description": "Convert PNG, JPG or SVG to a multi-size .ico file",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "app-icon-generator",
    "name": "App Icon Generator",
    "description": "Every iOS and Android launcher icon size from one image",
    "categories": [
      "images",
      "developer"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "remove-background",
    "name": "Remove Solid Background",
    "description": "Make plain or white backgrounds transparent, logos, products, signatures",
    "categories": [
      "images"
    ],
    "accepts": [],
    "engine": "image-filters"
  },
  {
    "id": "remove-white-background",
    "name": "Remove White Background",
    "description": "Turn white pixels transparent, including inside letters",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "signature-extractor",
    "name": "Signature Extractor",
    "description": "Lift a handwritten signature off paper as a transparent PNG",
    "categories": [
      "images",
      "business"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "green-screen-remover",
    "name": "Green Screen Remover",
    "description": "Chroma-key green or blue backgrounds with spill suppression",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-filters"
  },
  {
    "id": "meme-generator",
    "name": "Meme Generator",
    "description": "Classic top and bottom text on any image",
    "categories": [
      "images",
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "add-caption",
    "name": "Add Caption to Image",
    "description": "A clean caption bar above or below an image",
    "categories": [
      "images",
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "add-text-to-image",
    "name": "Add Text to Image",
    "description": "Place text with outline, font and position on a photo",
    "categories": [
      "images"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "image-to-ascii",
    "name": "Image to ASCII Art",
    "description": "Text art from an image, plain, Unicode blocks or coloured HTML",
    "categories": [
      "images",
      "text"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-encode"
  },
  {
    "id": "sprite-sheet-generator",
    "name": "Sprite Sheet Generator",
    "description": "Pack icons or frames into one PNG with CSS and JSON",
    "categories": [
      "images",
      "developer",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "placeholder-image",
    "name": "Placeholder Image Generator",
    "description": "Dummy images of any size as PNG, JPG, WebP or SVG",
    "categories": [
      "images",
      "developer",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "image-to-base64",
    "name": "Image to Base64",
    "description": "Encode an image as a Base64 data URI for HTML or CSS",
    "categories": [
      "images",
      "developer"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-encode"
  },
  {
    "id": "batch-images",
    "name": "Batch Image Processor",
    "description": "Resize, convert and compress many images to a ZIP",
    "categories": [
      "images",
      "files"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-convert"
  },
  {
    "id": "pdf-images",
    "name": "Extract PDF Images",
    "description": "Save the images embedded inside a PDF",
    "categories": [
      "images",
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "svg-to-png",
    "name": "SVG to PNG",
    "description": "Rasterize SVG at any size",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [
      ".svg"
    ],
    "engine": "design-svg"
  },
  {
    "id": "color-blindness-simulator",
    "name": "Color Blindness Simulator",
    "description": "See images and palettes as people with color vision deficiencies do",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "design-color"
  },
  {
    "id": "background-generator",
    "name": "Background Generator",
    "description": "Wallpapers: mesh, gradients, noise and patterns at any size",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "mesh-gradient-generator",
    "name": "Mesh Gradient Generator",
    "description": "Soft, blended multi-color gradients",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "pattern-generator",
    "name": "Pattern Generator",
    "description": "Dots, grids, stripes, waves, checks and geometric patterns",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "noise-texture-generator",
    "name": "Noise Texture Generator",
    "description": "Grainy textures as PNG",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "css-pattern-generator",
    "name": "CSS Pattern Generator",
    "description": "Patterns you can copy as pure CSS backgrounds",
    "categories": [
      "images",
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "gif-frames",
    "name": "GIF Frame Extractor",
    "description": "Split an animated GIF into individual frames",
    "categories": [
      "images",
      "media"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "webcam-photo",
    "name": "Webcam Photo",
    "description": "Take photos with your camera, with a countdown",
    "categories": [
      "images",
      "media"
    ],
    "accepts": [],
    "engine": "media-recorder"
  },
  {
    "id": "pdf-editor",
    "name": "PDF Editor",
    "description": "Add text, images and signatures, fill forms, organize pages and redact PDFs",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-studio",
    "name": "PDF Studio",
    "description": "Organize, annotate, sign and watermark, all in one workspace",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-compress",
    "name": "Compress PDF",
    "description": "Reduce PDF file size locally",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-merge",
    "name": "Merge PDF",
    "description": "Combine multiple PDFs in any order",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-merge"
  },
  {
    "id": "pdf-unlock",
    "name": "Unlock PDF",
    "description": "Remove a PDF’s password or printing/copying restrictions",
    "categories": [
      "pdf",
      "security"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-split",
    "name": "Split PDF",
    "description": "Split by ranges, every page or every N pages",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-split"
  },
  {
    "id": "pdf-redact",
    "name": "Redact PDF (secure)",
    "description": "Black out text so it’s truly removed, search or draw, then flatten",
    "categories": [
      "pdf",
      "security"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-viewer",
    "name": "PDF Viewer",
    "description": "Fast, private PDF reading with zoom and search",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-extract",
    "name": "Extract Pages",
    "description": "Pick pages and save them as a new PDF",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-split"
  },
  {
    "id": "pdf-delete-pages",
    "name": "Delete Pages",
    "description": "Remove unwanted pages",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-reorder",
    "name": "Reorder Pages",
    "description": "Drag pages into a new order",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-rotate",
    "name": "Rotate Pages",
    "description": "Turn individual pages or all of them",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-duplicate",
    "name": "Duplicate Pages",
    "description": "Copy pages within a document",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-reverse",
    "name": "Reverse Pages",
    "description": "Flip the page order",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-organizer",
    "name": "Page Organizer",
    "description": "Visual page grid for any document",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-annotate",
    "name": "PDF Annotator",
    "description": "Highlight, underline, draw and comment",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-sign",
    "name": "Sign PDF",
    "description": "Draw or type a signature and place it",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-to-text",
    "name": "PDF to Text",
    "description": "Extract the text layer from every page",
    "categories": [
      "pdf",
      "text"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-inspector",
    "name": "PDF Metadata",
    "description": "View and edit title, author and document info",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-remove-metadata",
    "name": "Remove PDF Metadata",
    "description": "Strip author, software and XMP metadata",
    "categories": [
      "pdf",
      "security"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-size-analyzer",
    "name": "PDF Size Analyzer",
    "description": "See what makes a PDF large: images, fonts, pages",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-watermark",
    "name": "Add Watermark",
    "description": "Stamp text diagonally across pages",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-watermark-remover",
    "name": "Remove PDF Watermark",
    "description": "Find and remove watermarks, stamps and overlays added to PDF pages",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-page-numbers",
    "name": "Add Page Numbers",
    "description": "Number pages with your choice of format and position",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-screenshot",
    "name": "PDF Screenshot",
    "description": "Capture a region of a page as a crisp PNG",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-delete-blank",
    "name": "Remove Pages by Range",
    "description": "Drop page ranges like 2-4, 9",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-compare",
    "name": "Compare PDFs",
    "description": "Side-by-side, overlay, blink and difference views with per-page change scores",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-header-footer",
    "name": "PDF Header & Footer",
    "description": "Add file name, dates and page numbers to the top and bottom",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-add-date",
    "name": "Add Date to PDF",
    "description": "Stamp today’s (or any) date on every page",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-bates",
    "name": "Bates Numbering",
    "description": "Sequential legal numbering like ACME-000001",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-studio"
  },
  {
    "id": "pdf-flatten",
    "name": "Flatten PDF Form",
    "description": "Turn filled-in form fields into fixed page content",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-structure",
    "name": "PDF Structure Inspector",
    "description": "Version, pages, fonts, attachments, color spaces and annotations",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-page-counter",
    "name": "PDF Page Counter",
    "description": "How many pages: plus paper sizes and orientation",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-page-dimensions",
    "name": "PDF Page Size & Orientation",
    "description": "Exact size, paper name, rotation and boxes for every page",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-version",
    "name": "PDF Version Checker",
    "description": "PDF version, encryption, tagging and fast web view",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-fonts",
    "name": "PDF Font Inspector",
    "description": "Which fonts are used, embedded or substituted",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-attachments",
    "name": "PDF Attachment Extractor",
    "description": "List and save files embedded inside a PDF",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-color-space",
    "name": "PDF Color Space Inspector",
    "description": "Image color spaces (RGB, CMYK, gray) and annotation types",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "text-to-pdf",
    "name": "Text to PDF",
    "description": "Turn plain text into a clean, paginated PDF",
    "categories": [
      "pdf",
      "text"
    ],
    "accepts": [],
    "engine": "pdf-from-text"
  },
  {
    "id": "markdown-to-pdf",
    "name": "Markdown to PDF",
    "description": "Print Markdown as a styled PDF (any language)",
    "categories": [
      "pdf",
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "pdf-from-text"
  },
  {
    "id": "docx-to-pdf",
    "name": "Word to PDF",
    "description": "Convert Word documents (DOCX) to PDF with selectable text",
    "categories": [
      "pdf"
    ],
    "accepts": [],
    "engine": "pdf-from-text"
  },
  {
    "id": "pptx-to-pdf",
    "name": "PowerPoint to PDF",
    "description": "Convert PowerPoint slides (PPTX) to a PDF, one slide per page",
    "categories": [
      "pdf"
    ],
    "accepts": [],
    "engine": "pdf-from-text"
  },
  {
    "id": "xlsx-to-pdf",
    "name": "Excel to PDF",
    "description": "Convert Excel spreadsheets (XLSX) and CSV files to PDF",
    "categories": [
      "pdf"
    ],
    "accepts": [],
    "engine": "pdf-from-text"
  },
  {
    "id": "html-to-pdf",
    "name": "HTML to PDF",
    "description": "Print sanitized HTML as a PDF via your browser",
    "categories": [
      "pdf",
      "developer"
    ],
    "accepts": [],
    "engine": "pdf-from-text"
  },
  {
    "id": "pdf-word-counter",
    "name": "PDF Word Counter",
    "description": "Words, characters, reading time and per-page counts",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-to-html",
    "name": "PDF to HTML",
    "description": "Convert the text layer into simple semantic HTML",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-presentation",
    "name": "PDF Presentation Mode",
    "description": "Full-screen slides with keyboard navigation",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-to-webp",
    "name": "PDF to WebP",
    "description": "Render pages as WebP images (where the browser supports it)",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-to-jpg",
    "name": "PDF to JPG",
    "description": "Render pages as JPEG images",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-to-png",
    "name": "PDF to PNG",
    "description": "Render pages as lossless PNG images",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-render"
  },
  {
    "id": "pdf-extract-odd-even",
    "name": "Extract Odd or Even Pages",
    "description": "Split out odd or even pages (e.g. for duplex scans)",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-split"
  },
  {
    "id": "pdf-protect",
    "name": "Protect PDF",
    "description": "Encrypt a PDF with a password (AES-256)",
    "categories": [
      "pdf",
      "security"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-change-password",
    "name": "Change PDF Password",
    "description": "Replace the password or permissions of a protected PDF",
    "categories": [
      "pdf",
      "security"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-restrict",
    "name": "Restrict PDF Permissions",
    "description": "Block copying, editing or printing without an open password",
    "categories": [
      "pdf",
      "security"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-n-up",
    "name": "N-up PDF (Pages per Sheet)",
    "description": "Put 2, 4, 6, 9 or 16 pages on each sheet to save paper",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-booklet",
    "name": "PDF Booklet Maker",
    "description": "Impose pages for printing and folding into a booklet",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-organize"
  },
  {
    "id": "pdf-crop",
    "name": "Crop PDF",
    "description": "Trim page margins, with automatic white-space detection",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-resize",
    "name": "Resize PDF Pages",
    "description": "Scale pages to A4, Letter, A3, A5 or Legal",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-margins",
    "name": "Add Margins to PDF",
    "description": "Add white space around pages for binding or notes",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-inspect"
  },
  {
    "id": "pdf-interleave",
    "name": "Merge Front & Back Scans",
    "description": "Interleave two PDFs: front 1, back 1, front 2…",
    "categories": [
      "pdf"
    ],
    "accepts": [
      ".pdf"
    ],
    "engine": "pdf-merge"
  },
  {
    "id": "latex-editor",
    "name": "LaTeX Editor",
    "description": "Write LaTeX and compile real PDFs in your browser with TeX Live",
    "categories": [
      "pdf",
      "text"
    ],
    "accepts": [],
    "engine": "text-latex"
  },
  {
    "id": "csv-studio",
    "name": "CSV Studio",
    "description": "Explore, profile, clean, chart and export tabular data",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "json-studio",
    "name": "JSON Studio",
    "description": "Format, validate, explore and convert JSON",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-formatter",
    "name": "JSON Formatter",
    "description": "Beautify or minify JSON with your indentation",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "mock-data-generator",
    "name": "Mock Data Generator",
    "description": "Synthetic users, orders and more, JSON, CSV, SQL or TypeScript",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [],
    "engine": "data-mock"
  },
  {
    "id": "csv-analyzer",
    "name": "CSV Analyzer",
    "description": "Column types, statistics, distributions and outliers",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-cleaner",
    "name": "CSV Cleaner",
    "description": "Trim, dedupe, rename, split and convert columns",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-chart",
    "name": "CSV Charts",
    "description": "Bar, line, histogram, scatter and pie charts",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-duplicates",
    "name": "Duplicate Row Finder",
    "description": "Count and remove exact duplicate rows",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-missing",
    "name": "Missing Value Analyzer",
    "description": "Find empty cells per column at a glance",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-split-column",
    "name": "Column Splitter",
    "description": "Split one column into several by a delimiter",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-merge-columns",
    "name": "Column Merger",
    "description": "Join columns into one with a separator",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-sort-filter",
    "name": "Sort & Filter Data",
    "description": "Sort by any column and filter rows instantly",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-to-json",
    "name": "CSV to JSON",
    "description": "Turn CSV rows into a JSON array of objects",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "json-to-csv",
    "name": "JSON to CSV",
    "description": "Flatten JSON arrays into a spreadsheet",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "json-validator",
    "name": "JSON Validator",
    "description": "Find syntax errors with exact line and column",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-viewer",
    "name": "JSON Viewer",
    "description": "Collapsible tree view for large documents",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-schema",
    "name": "JSON Schema Generator",
    "description": "Infer a JSON Schema from sample data",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-diff",
    "name": "JSON Diff",
    "description": "Compare two JSON documents, key order ignored",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-diff"
  },
  {
    "id": "tsv-to-csv",
    "name": "TSV to CSV",
    "description": "Tab-separated to comma-separated, with correct quoting",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-to-tsv",
    "name": "CSV to TSV",
    "description": "Comma-separated to tab-separated",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-delimiter-converter",
    "name": "CSV Delimiter Converter",
    "description": "Switch between comma, semicolon, tab and pipe",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-validator",
    "name": "CSV Validator",
    "description": "Find ragged rows, duplicate headers and parse errors",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "csv-formatter",
    "name": "CSV Formatter",
    "description": "Normalize quoting, trim cells and fix line endings",
    "categories": [
      "data"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "statistics-calculator",
    "name": "Statistics Calculator",
    "description": "Mean, median, mode, standard deviation, percentiles and outliers",
    "categories": [
      "data",
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "standard-deviation",
    "name": "Standard Deviation Calculator",
    "description": "Sample and population standard deviation and variance",
    "categories": [
      "data"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "percentile-calculator",
    "name": "Percentile Calculator",
    "description": "Quartiles, IQR and P10–P99",
    "categories": [
      "data"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "yaml-json",
    "name": "YAML ⇄ JSON",
    "description": "Convert between YAML and JSON both ways",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-minifier",
    "name": "JSON Minifier",
    "description": "Remove whitespace and see the size saved",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-sort-keys",
    "name": "JSON Sort Keys",
    "description": "Alphabetize keys at every level",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-flatten",
    "name": "JSON Flatten",
    "description": "Nested objects to dot-path keys",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-unflatten",
    "name": "JSON Unflatten",
    "description": "Dot-path keys back to nested JSON",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-escape",
    "name": "JSON Escape",
    "description": "Turn text into a JSON string literal",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-unescape",
    "name": "JSON Unescape",
    "description": "Turn a JSON string literal back into text",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-path",
    "name": "JSONPath Tester",
    "description": "Query JSON with $.store.book[*].title and filters",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "json-to-typescript",
    "name": "JSON to TypeScript",
    "description": "Generate interfaces from a JSON sample",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "csv-to-sql",
    "name": "CSV to SQL INSERT",
    "description": "INSERT statements (and CREATE TABLE) from CSV",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-csv"
  },
  {
    "id": "json-to-sql",
    "name": "JSON to SQL INSERT",
    "description": "INSERT statements from an array of JSON objects",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "mock-csv",
    "name": "Mock CSV Generator",
    "description": "Synthetic CSV datasets from a schema",
    "categories": [
      "data",
      "developer"
    ],
    "accepts": [
      ".csv",
      ".tsv"
    ],
    "engine": "data-mock"
  },
  {
    "id": "regex-tester",
    "name": "Regex Tester",
    "description": "Live matching, capture groups and replace",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-regex"
  },
  {
    "id": "diff-checker",
    "name": "Diff Checker",
    "description": "Compare text, JSON or code side by side",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-diff"
  },
  {
    "id": "jwt-decoder",
    "name": "JWT Decoder",
    "description": "Decode header and claims, verify HMAC signatures",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "dev-jwt"
  },
  {
    "id": "color-tools",
    "name": "Color Picker",
    "description": "Pick and convert HEX, RGB, HSL and HSV",
    "categories": [
      "developer",
      "design"
    ],
    "accepts": [],
    "engine": "design-color"
  },
  {
    "id": "uuid-generator",
    "name": "UUID Generator",
    "description": "Generate UUID v4 and time-ordered v7 IDs",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "url-cleaner",
    "name": "URL Cleaner",
    "description": "Strip utm_, fbclid, gclid and other tracking from links",
    "categories": [
      "developer",
      "social",
      "security"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "timestamp-converter",
    "name": "Timestamp Converter",
    "description": "Unix time, ISO 8601 and time zones",
    "categories": [
      "developer",
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "base64",
    "name": "Base64 Encoder",
    "description": "Encode text or files as Base64 and data URLs",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "contrast-checker",
    "name": "Contrast Checker",
    "description": "WCAG 2 contrast ratio for text and UI",
    "categories": [
      "developer",
      "design"
    ],
    "accepts": [],
    "engine": "design-contrast"
  },
  {
    "id": "regex-library",
    "name": "Regex Patterns",
    "description": "Ready-made patterns for emails, URLs, dates and more",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-regex"
  },
  {
    "id": "base64-decode",
    "name": "Base64 Decoder",
    "description": "Decode Base64 back to text or a file",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "url-encoder",
    "name": "URL Encoder",
    "description": "Percent-encode text and parse query strings",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "url-decoder",
    "name": "URL Decoder",
    "description": "Decode percent-encoded URLs and parameters",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "html-entities",
    "name": "HTML Encoder",
    "description": "Escape text as HTML entities",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "html-decode",
    "name": "HTML Decoder",
    "description": "Turn &amp; and &#x27; back into characters",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "hash-generator",
    "name": "Hash Generator",
    "description": "SHA-1, SHA-256, SHA-384, SHA-512 and HMAC",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-hash"
  },
  {
    "id": "nanoid-generator",
    "name": "Nano ID Generator",
    "description": "Short, URL-safe random IDs with custom alphabets",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "sql-formatter",
    "name": "SQL Formatter",
    "description": "Format and highlight SQL for many dialects",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "sql-minifier",
    "name": "SQL Minifier",
    "description": "Collapse SQL onto a single line",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "yaml-formatter",
    "name": "YAML Formatter",
    "description": "Validate and format YAML, convert to JSON",
    "categories": [
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "dev-format"
  },
  {
    "id": "xml-formatter",
    "name": "XML Formatter",
    "description": "Pretty-print, minify and validate XML",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "xml-validator",
    "name": "XML Validator",
    "description": "Check that XML is well-formed",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "cron-helper",
    "name": "Cron Expression Helper",
    "description": "Explain cron schedules and preview next runs",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "http-status",
    "name": "HTTP Status Codes",
    "description": "Every status code with meaning and usage",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "mime-lookup",
    "name": "MIME Type Lookup",
    "description": "Find the MIME type for an extension, or the reverse",
    "categories": [
      "developer",
      "files"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "user-agent",
    "name": "User-Agent Inspector",
    "description": "Parse browser, engine, OS and device from a UA string",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "browser-info",
    "name": "Browser Info",
    "description": "Screen, features and capabilities of this browser",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "keyboard-tester",
    "name": "Keyboard Inspector",
    "description": "See key, code and modifiers for any keypress, plus app shortcuts",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "hex-encoder",
    "name": "Hex Encoder",
    "description": "Text to hexadecimal UTF-8 bytes",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "hex-decoder",
    "name": "Hex Decoder",
    "description": "Hexadecimal bytes back to text",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "binary-converter",
    "name": "Text ⇄ Binary",
    "description": "Text to 8-bit binary and back",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "ascii-converter",
    "name": "Text ⇄ ASCII Codes",
    "description": "Characters to decimal byte values and back",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "octal-converter",
    "name": "Text ⇄ Octal",
    "description": "Characters to octal byte values",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "unicode-converter",
    "name": "Unicode Escape Converter",
    "description": "Text ⇄ \\u escapes, code points and back",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "code-point-converter",
    "name": "Text ⇄ Unicode Code Points",
    "description": "U+0041 notation for every character",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "base32-encoder",
    "name": "Base32 Encode / Decode",
    "description": "RFC 4648 Base32 (used by TOTP secrets)",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "rot13",
    "name": "ROT13",
    "description": "The classic letter-rotation cipher",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "morse-code",
    "name": "Morse Code Translator",
    "description": "Text ⇄ Morse code",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "unicode-inspector",
    "name": "Unicode Character Inspector",
    "description": "Code point, UTF-8/16 bytes and type of every character",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "url-parser",
    "name": "URL Parser",
    "description": "Break a URL into protocol, host, path, query and fragment",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "utm-cleaner",
    "name": "UTM Cleaner",
    "description": "Remove UTM campaign parameters from a link",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "query-string-builder",
    "name": "Query String Builder",
    "description": "Build properly encoded ?key=value strings",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "query-string-parser",
    "name": "Query String Parser",
    "description": "See every parameter in a URL, decoded",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "utm-builder",
    "name": "UTM Link Builder",
    "description": "Campaign URLs with utm_source, medium and campaign",
    "categories": [
      "developer",
      "business",
      "social"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "http-client",
    "name": "HTTP Client",
    "description": "Send GET, POST, PUT, PATCH and DELETE requests from your browser",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-http"
  },
  {
    "id": "curl-converter",
    "name": "cURL Converter",
    "description": "Turn a cURL command into fetch, Axios, Python, Go or PHP",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-http"
  },
  {
    "id": "curl-generator",
    "name": "cURL Generator",
    "description": "Build a cURL command from a request form",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-http"
  },
  {
    "id": "fetch-generator",
    "name": "fetch() Code Generator",
    "description": "JavaScript fetch code for any request",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-http"
  },
  {
    "id": "axios-generator",
    "name": "Axios Code Generator",
    "description": "Axios request code for any request",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-http"
  },
  {
    "id": "httpie-generator",
    "name": "HTTPie Command Generator",
    "description": "HTTPie commands for any request",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-http"
  },
  {
    "id": "http-headers-reference",
    "name": "HTTP Headers Reference",
    "description": "What every common request and response header does",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "git-commands",
    "name": "Git Command Reference",
    "description": "Everyday git commands, with undo recipes",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "ascii-table",
    "name": "ASCII Table",
    "description": "All 128 ASCII characters with decimal, hex, octal and binary",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "gitignore-generator",
    "name": "Gitignore Generator",
    "description": "Combine templates for Node, Python, Go, Rust, Next.js, IDEs and OSes",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "conventional-commit",
    "name": "Conventional Commit Builder",
    "description": "Well-formed commit messages with type, scope and breaking changes",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "git-branch-name",
    "name": "Git Branch Name Generator",
    "description": "Clean branch names from a ticket and description",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "semver-calculator",
    "name": "SemVer Calculator",
    "description": "Parse, compare and bump versions; check npm ranges",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "semver-parser",
    "name": "SemVer Parser",
    "description": "Major, minor, patch, pre-release and build parts",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "github-url-parser",
    "name": "GitHub URL Parser",
    "description": "Owner, repo, branch and path, plus raw, clone and ZIP links",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-url"
  },
  {
    "id": "sql-insert-generator",
    "name": "SQL INSERT Generator",
    "description": "Batch INSERTs for PostgreSQL, MySQL, SQLite and SQL Server",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "sql-in-clause",
    "name": "SQL IN Clause Generator",
    "description": "Turn a list of values into IN (…)",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "mock-json",
    "name": "Mock JSON Generator",
    "description": "Synthetic JSON records from a schema",
    "categories": [
      "developer"
    ],
    "accepts": [
      ".json",
      ".yaml",
      ".yml"
    ],
    "engine": "data-mock"
  },
  {
    "id": "html-formatter",
    "name": "HTML Formatter",
    "description": "Beautify HTML with consistent indentation",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "html-minifier",
    "name": "HTML Minifier",
    "description": "Remove whitespace and comments from HTML",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "css-formatter",
    "name": "CSS Formatter",
    "description": "Beautify CSS rules and media queries",
    "categories": [
      "developer",
      "design"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "css-minifier",
    "name": "CSS Minifier",
    "description": "Smaller CSS with strings and comments handled safely",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-format"
  },
  {
    "id": "html-playground",
    "name": "HTML / CSS / JS Playground",
    "description": "Write code and see it run in a locked-down sandbox",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-playground"
  },
  {
    "id": "css-playground",
    "name": "CSS Playground",
    "description": "Try CSS against live HTML",
    "categories": [
      "developer",
      "design"
    ],
    "accepts": [],
    "engine": "dev-playground"
  },
  {
    "id": "javascript-playground",
    "name": "JavaScript Playground",
    "description": "Run JavaScript with a console, no network access",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-playground"
  },
  {
    "id": "regex-escape",
    "name": "Regex Escape",
    "description": "Escape special characters so text matches literally",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-regex"
  },
  {
    "id": "regex-splitter",
    "name": "Regex Splitter",
    "description": "Split text on a regular expression",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-regex"
  },
  {
    "id": "regex-match-extractor",
    "name": "Regex Match Extractor",
    "description": "Pull every match or capture group into a list",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-regex"
  },
  {
    "id": "jwt-generator",
    "name": "JWT Generator / Signer",
    "description": "Sign JWTs with HS256, RS256, PS256, ES256 or EdDSA",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "dev-jwt"
  },
  {
    "id": "subnet-calculator",
    "name": "Subnet / CIDR Calculator",
    "description": "Network, broadcast, host range and mask for any IPv4 CIDR",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-network"
  },
  {
    "id": "cidr-splitter",
    "name": "Subnet Splitter",
    "description": "Divide a network into equal smaller subnets",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-network"
  },
  {
    "id": "ip-range-to-cidr",
    "name": "IP Range to CIDR",
    "description": "The smallest set of CIDR blocks covering a range",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-network"
  },
  {
    "id": "ipv6-calculator",
    "name": "IPv6 Calculator",
    "description": "Compress, expand and analyse IPv6 addresses and prefixes",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-network"
  },
  {
    "id": "ip-converter",
    "name": "IP Address Converter",
    "description": "IPv4 as integer, hex, binary and IPv4-mapped IPv6",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-network"
  },
  {
    "id": "chmod-calculator",
    "name": "chmod Calculator",
    "description": "Unix permissions: checkboxes, octal, symbolic and umask",
    "categories": [
      "developer"
    ],
    "accepts": [],
    "engine": "dev-ref"
  },
  {
    "id": "code-to-image",
    "name": "Code to Image",
    "description": "Beautiful highlighted code screenshots for slides and posts",
    "categories": [
      "developer",
      "design",
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "unix-timestamp",
    "name": "Unix Timestamp",
    "description": "Current epoch time and conversions",
    "categories": [
      "developer",
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "camel-case",
    "name": "camelCase",
    "description": "Convert text to camelCase",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "pascal-case",
    "name": "PascalCase",
    "description": "Convert text to PascalCase",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "snake-case",
    "name": "snake_case",
    "description": "Convert text to snake_case",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "kebab-case",
    "name": "kebab-case",
    "description": "Convert text to kebab-case",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "slug-generator",
    "name": "Slug Generator",
    "description": "Turn titles into clean URL slugs",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "whitespace-visualizer",
    "name": "Whitespace Visualizer",
    "description": "Reveal tabs, NBSPs and invisible characters",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "constant-case",
    "name": "CONSTANT_CASE",
    "description": "Convert text to CONSTANT_CASE",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "dot-case",
    "name": "dot.case",
    "description": "Convert text to dot.case",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "path-case",
    "name": "path/case",
    "description": "Convert text to path/case",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "lowercase",
    "name": "lowercase",
    "description": "Convert text to lowercase",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "uppercase",
    "name": "UPPERCASE",
    "description": "Convert text to UPPERCASE",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "title-case",
    "name": "Title Case",
    "description": "Convert text to Title Case",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "sentence-case",
    "name": "Sentence case",
    "description": "Convert text to Sentence case",
    "categories": [
      "developer",
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "clamp-generator",
    "name": "CSS clamp() Generator",
    "description": "Fluid font sizes and spacing between two viewport widths",
    "categories": [
      "developer",
      "design"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "hex-viewer",
    "name": "Hex Viewer",
    "description": "Raw bytes of any file in hex and ASCII, with search and an inspector",
    "categories": [
      "developer",
      "files"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "px-to-rem",
    "name": "px ⇄ rem / em Converter",
    "description": "Pixels to rem and em (and back) for any root size",
    "categories": [
      "developer",
      "design",
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "viewport-calculator",
    "name": "Viewport Unit Calculator",
    "description": "vw, vh, vmin and vmax to pixels",
    "categories": [
      "developer",
      "design",
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "grid-calculator",
    "name": "8px Grid Calculator",
    "description": "Snap sizes to an 8-point (or any) grid",
    "categories": [
      "developer",
      "design",
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "golden-ratio",
    "name": "Golden Ratio Calculator",
    "description": "Split a size by φ and build a golden type scale",
    "categories": [
      "developer",
      "design",
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "number-base-converter",
    "name": "Number Base Converter",
    "description": "Binary, octal, decimal, hex and any base 2–36, any size",
    "categories": [
      "developer",
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-encode"
  },
  {
    "id": "random-string",
    "name": "Random String Generator",
    "description": "Random strings from any character set",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "secret-generator",
    "name": "Secret Key Generator",
    "description": "256-bit keys as hex, Base64 or Base64URL",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "file-hash",
    "name": "File Hash / Checksum",
    "description": "SHA-256, SHA-384, SHA-512 and SHA-1 of any file, verify downloads",
    "categories": [
      "developer",
      "files",
      "security"
    ],
    "accepts": [
      "*"
    ],
    "engine": "sec-hash"
  },
  {
    "id": "totp-generator",
    "name": "2FA Code Generator (TOTP)",
    "description": "Live authenticator codes from a secret or otpauth:// link, plus setup QR codes",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-keys"
  },
  {
    "id": "key-pair-generator",
    "name": "Key Pair Generator",
    "description": "Ed25519, RSA and ECDSA keys as OpenSSH, PEM and JWK",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-keys"
  },
  {
    "id": "ssh-key-generator",
    "name": "SSH Key Generator",
    "description": "id_ed25519 / id_rsa key pairs ready for ~/.ssh and GitHub",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-keys"
  },
  {
    "id": "rsa-key-generator",
    "name": "RSA Key Generator",
    "description": "2048–4096-bit RSA keys in PEM (SPKI / PKCS#8)",
    "categories": [
      "developer",
      "security"
    ],
    "accepts": [],
    "engine": "sec-keys"
  },
  {
    "id": "og-image-maker",
    "name": "Open Graph Image (1200×630)",
    "description": "Link-preview images for websites and blogs",
    "categories": [
      "developer",
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "markdown-editor",
    "name": "Markdown Editor",
    "description": "Write Markdown with a live, sanitized preview",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "text-cleaner",
    "name": "Text Cleaner",
    "description": "Trim, dedupe, sort and clean up messy text",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "word-counter",
    "name": "Word Counter",
    "description": "Count words as you type or paste",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "case-converter",
    "name": "Case Converter",
    "description": "UPPER, lower, Title, Sentence and code cases",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "markdown-preview",
    "name": "Markdown Preview",
    "description": "Render a Markdown file full-width",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "text-analyzer",
    "name": "Text Analyzer",
    "description": "Words, sentences, paragraphs, reading time",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "character-counter",
    "name": "Character Counter",
    "description": "Characters with and without spaces, bytes",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "reading-time",
    "name": "Reading Time",
    "description": "Estimate reading and speaking time",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "remove-duplicate-lines",
    "name": "Remove Duplicate Lines",
    "description": "Keep the first of every repeated line",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "sort-lines",
    "name": "Sort Lines",
    "description": "Alphabetical, natural or by length",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "reverse-lines",
    "name": "Reverse Lines",
    "description": "Flip the order of lines",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "remove-empty-lines",
    "name": "Remove Empty Lines",
    "description": "Delete blank lines",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "extract-urls",
    "name": "Extract URLs",
    "description": "Pull every link out of text",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "extract-emails",
    "name": "Extract Emails",
    "description": "Find every email address",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "extract-hashtags",
    "name": "Extract Hashtags",
    "description": "Collect #hashtags from posts",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "extract-mentions",
    "name": "Extract Mentions",
    "description": "Collect @mentions from posts",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "lorem-ipsum",
    "name": "Lorem Ipsum",
    "description": "Placeholder paragraphs, sentences or words",
    "categories": [
      "text",
      "design"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "text-diff",
    "name": "Text Diff",
    "description": "Compare two versions of any text",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "dev-diff"
  },
  {
    "id": "find-replace",
    "name": "Find & Replace",
    "description": "Replace text with plain or regex search",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "line-numbers",
    "name": "Line Numbers",
    "description": "Add or remove line numbers",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "markdown-to-html",
    "name": "Markdown to HTML",
    "description": "Convert Markdown to clean, sanitized HTML",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "html-to-markdown",
    "name": "HTML to Markdown",
    "description": "Convert HTML (sanitized first) into Markdown",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "markdown-toc",
    "name": "Markdown TOC Generator",
    "description": "Table of contents with GitHub-style anchors",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "markdown-link-extractor",
    "name": "Markdown Link Extractor",
    "description": "Every link, image and reference in a Markdown file",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "markdown-formatter",
    "name": "Markdown Formatter",
    "description": "Consistent headings, bullets and spacing",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "text-markdown"
  },
  {
    "id": "duplicate-word-finder",
    "name": "Duplicate Word Finder",
    "description": "Overused words and accidental doubles like “the the”",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "repeated-phrase-finder",
    "name": "Repeated Phrase Finder",
    "description": "Phrases you used more than once",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "shuffle-lines",
    "name": "Shuffle Lines",
    "description": "Randomize the order of lines",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "trim-whitespace",
    "name": "Trim Whitespace",
    "description": "Remove spaces at the start and end of every line",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "remove-extra-spaces",
    "name": "Remove Extra Spaces",
    "description": "Collapse runs of spaces into one",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "strip-html-tags",
    "name": "Strip HTML Tags",
    "description": "Plain text from HTML markup",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "smart-quotes",
    "name": "Smart Quotes to Straight",
    "description": "Replace curly quotes and apostrophes with straight ones",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "extract-numbers",
    "name": "Extract Numbers",
    "description": "Pull every number out of text",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "extract-phone-numbers",
    "name": "Extract Phone Numbers",
    "description": "Find phone numbers in text",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "sentence-counter",
    "name": "Sentence Counter",
    "description": "Sentences, average length and readability",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "paragraph-counter",
    "name": "Paragraph Counter",
    "description": "How many paragraphs, words per paragraph",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "line-counter",
    "name": "Line Counter",
    "description": "Lines, blank lines and the longest line",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "markdown-diff",
    "name": "Markdown Diff",
    "description": "Compare two Markdown documents line by line",
    "categories": [
      "text"
    ],
    "accepts": [
      ".md",
      ".txt"
    ],
    "engine": "dev-diff"
  },
  {
    "id": "fancy-text-generator",
    "name": "Fancy Text Generator",
    "description": "30 Unicode styles: bold, script, bubbles, upside-down, that paste anywhere",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "bold-text-generator",
    "name": "Bold Text Generator",
    "description": "𝐁𝐨𝐥𝐝 Unicode text for posts and bios",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "italic-text-generator",
    "name": "Italic Text Generator",
    "description": "𝘐𝘵𝘢𝘭𝘪𝘤 Unicode text that pastes anywhere",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "cursive-text-generator",
    "name": "Cursive Text Generator",
    "description": "𝒮𝒸𝓇𝒾𝓅𝓉 and cursive Unicode letters",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "strikethrough-text",
    "name": "Strikethrough Text",
    "description": "S̶t̶r̶i̶k̶e̶ through text with combining marks",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "upside-down-text",
    "name": "Upside Down Text",
    "description": "Flip text upside down (ʇxǝʇ uʍop ǝpısdn)",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "small-caps-text",
    "name": "Small Caps Text",
    "description": "sᴍᴀʟʟ ᴄᴀᴘs Unicode text",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "bubble-text",
    "name": "Bubble Text",
    "description": "Ⓒⓘⓡⓒⓛⓔⓓ and squared letters",
    "categories": [
      "text",
      "social"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "fancy-to-plain-text",
    "name": "Fancy Text to Plain Text",
    "description": "Turn Unicode-styled text back into normal letters",
    "categories": [
      "text"
    ],
    "accepts": [],
    "engine": "text-fancy"
  },
  {
    "id": "text-redactor",
    "name": "Text Redactor",
    "description": "Black out emails, phone numbers, cards and names",
    "categories": [
      "text",
      "security"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "encrypt-text",
    "name": "Encrypt Text",
    "description": "Turn a message into password-protected Base64",
    "categories": [
      "text",
      "security"
    ],
    "accepts": [],
    "engine": "sec-aes"
  },
  {
    "id": "decrypt-text",
    "name": "Decrypt Text",
    "description": "Read a message encrypted with Encrypt Text",
    "categories": [
      "text",
      "security"
    ],
    "accepts": [],
    "engine": "sec-aes"
  },
  {
    "id": "gradient-generator",
    "name": "Gradient Generator",
    "description": "Linear, radial and conic CSS gradients",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "svg-tools",
    "name": "SVG Viewer",
    "description": "Preview and inspect SVG safely",
    "categories": [
      "design"
    ],
    "accepts": [
      ".svg"
    ],
    "engine": "design-svg"
  },
  {
    "id": "palette-generator",
    "name": "Palette Generator",
    "description": "Harmonies, shades, tints and full scales",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-color"
  },
  {
    "id": "css-shadow",
    "name": "Shadow Generator",
    "description": "Layered CSS box-shadows with live preview",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "border-radius",
    "name": "Border Radius",
    "description": "Per-corner border-radius CSS",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "type-scale",
    "name": "Type Scale",
    "description": "Modular typographic scale as CSS",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "font-pairing",
    "name": "Font Pairing",
    "description": "Try heading and body font combinations",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "font-inspector",
    "name": "Font Preview",
    "description": "Preview local font files and type specimens",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "svg-optimizer",
    "name": "SVG Optimizer",
    "description": "Minify SVG and strip editor metadata",
    "categories": [
      "design"
    ],
    "accepts": [
      ".svg"
    ],
    "engine": "design-svg"
  },
  {
    "id": "svg-inspector",
    "name": "SVG Inspector",
    "description": "viewBox, dimensions, elements and safety report",
    "categories": [
      "design"
    ],
    "accepts": [
      ".svg"
    ],
    "engine": "design-svg"
  },
  {
    "id": "spacing-calculator",
    "name": "Spacing Calculator",
    "description": "px ⇄ rem and spacing scales as CSS tokens",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "text-shadow-generator",
    "name": "Text Shadow Generator",
    "description": "Layered, 3D and neo-brutal text shadows",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "glassmorphism-generator",
    "name": "Glassmorphism Generator",
    "description": "Frosted-glass cards with backdrop blur",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "neumorphism-generator",
    "name": "Neumorphism Generator",
    "description": "Soft UI surfaces: flat, concave, convex, pressed",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "neo-brutalism-generator",
    "name": "Neo-Brutalism Generator",
    "description": "Thick borders, hard shadows and tactile states",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "css-button-generator",
    "name": "CSS Button Generator",
    "description": "Solid, outline, soft and neo-brutal buttons with hover states",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "css-blob-generator",
    "name": "CSS Blob Generator",
    "description": "Organic blob shapes with pure border-radius",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "css-noise-generator",
    "name": "CSS Noise Generator",
    "description": "Grain texture as a tiny inline SVG",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-css"
  },
  {
    "id": "responsive-font-calculator",
    "name": "Responsive Font Calculator",
    "description": "Font size that scales with the viewport, as clamp()",
    "categories": [
      "design"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "aspect-ratio",
    "name": "Aspect Ratio Calculator",
    "description": "Calculate and scale dimensions by ratio",
    "categories": [
      "design",
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "dpi-calculator",
    "name": "DPI & Print Size",
    "description": "Pixels, inches and DPI for printing",
    "categories": [
      "design",
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "file-inspector",
    "name": "File Inspector",
    "description": "Type, signature, metadata and hex for any file",
    "categories": [
      "files",
      "security"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "zip-tool",
    "name": "ZIP Extractor",
    "description": "Browse a ZIP and extract selected files",
    "categories": [
      "files"
    ],
    "accepts": [
      ".zip"
    ],
    "engine": "files-zip"
  },
  {
    "id": "zip-create",
    "name": "ZIP Creator",
    "description": "Bundle files and folders into a ZIP",
    "categories": [
      "files"
    ],
    "accepts": [
      ".zip"
    ],
    "engine": "files-zip"
  },
  {
    "id": "file-type-detector",
    "name": "File Type Detector",
    "description": "Identify a file by its contents, not its name",
    "categories": [
      "files"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "file-size-analyzer",
    "name": "File Size Analyzer",
    "description": "See what takes up space in a folder",
    "categories": [
      "files"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "batch-rename",
    "name": "Batch Rename",
    "description": "Rename many files with patterns, then download as ZIP",
    "categories": [
      "files"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "duplicate-files",
    "name": "Duplicate File Finder",
    "description": "Find identical files by content hash",
    "categories": [
      "files"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "file-compare",
    "name": "File Compare",
    "description": "Check whether two files are byte-for-byte identical",
    "categories": [
      "files"
    ],
    "accepts": [
      "*"
    ],
    "engine": "files-inspect"
  },
  {
    "id": "folder-inspector",
    "name": "Folder Overview",
    "description": "Count files by type across a dropped folder",
    "categories": [
      "files"
    ],
    "accepts": [],
    "engine": "files-inspect"
  },
  {
    "id": "zip-browser",
    "name": "Archive Browser",
    "description": "Look inside ZIP files without extracting",
    "categories": [
      "files"
    ],
    "accepts": [
      ".zip"
    ],
    "engine": "files-zip"
  },
  {
    "id": "encrypt-file",
    "name": "Encrypt File",
    "description": "Lock any file with a password (AES-256-GCM)",
    "categories": [
      "files",
      "security"
    ],
    "accepts": [
      "*"
    ],
    "engine": "sec-aes"
  },
  {
    "id": "decrypt-file",
    "name": "Decrypt File",
    "description": "Open a .enc file encrypted with Encrypt File",
    "categories": [
      "files",
      "security"
    ],
    "accepts": [
      "*"
    ],
    "engine": "sec-aes"
  },
  {
    "id": "scientific-calculator-pro",
    "name": "Scientific Calculator Pro",
    "description": "Full scientific calculator: trig, logs, powers, roots, factorials, nCr, memory and history",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "unit-converter",
    "name": "Unit Converter",
    "description": "Length, mass, temperature, data, speed and more",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "compound-interest",
    "name": "Compound Interest",
    "description": "Growth with contributions, year by year",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "qr-generator",
    "name": "QR Code Generator",
    "description": "Links, text, Wi-Fi, contacts and more, PNG or SVG",
    "categories": [
      "utilities",
      "business",
      "social"
    ],
    "accepts": [],
    "engine": "files-qr"
  },
  {
    "id": "length-converter",
    "name": "Length Converter",
    "description": "Convert length units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "weight-converter",
    "name": "Weight Converter",
    "description": "Convert weight units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "temperature-converter",
    "name": "Temperature Converter",
    "description": "Convert temperature units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "speed-converter",
    "name": "Speed Converter",
    "description": "Convert speed units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "area-converter",
    "name": "Area Converter",
    "description": "Convert area units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "volume-converter",
    "name": "Volume Converter",
    "description": "Convert volume units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "bytes-converter",
    "name": "Bytes Converter",
    "description": "Convert bytes units instantly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-units"
  },
  {
    "id": "percentage-calculator",
    "name": "Percentage Calculator",
    "description": "Percent of, what percent, change and difference",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "percentage-change",
    "name": "Percentage Change",
    "description": "Increase or decrease between two values",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "ratio-calculator",
    "name": "Ratio Calculator",
    "description": "Simplify ratios and solve a : b = c : x",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "cagr-calculator",
    "name": "CAGR Calculator",
    "description": "Compound annual growth rate between two values",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "loan-calculator",
    "name": "Loan Calculator",
    "description": "Monthly payment, total interest and amortization",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "emi-calculator",
    "name": "EMI Calculator",
    "description": "Equated monthly installment for any loan",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "discount-calculator",
    "name": "Discount Calculator",
    "description": "Sale price, savings and stacked discounts",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "tip-calculator",
    "name": "Tip Calculator",
    "description": "Tip and split the bill",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "time-calculator",
    "name": "Time Calculator",
    "description": "Add and subtract hours, minutes and seconds",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "date-difference",
    "name": "Date Difference",
    "description": "Days, weeks and business days between dates",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "timezone-converter",
    "name": "Time Zone Converter",
    "description": "Compare a moment across time zones",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "resolution-calculator",
    "name": "Resolution Calculator",
    "description": "Megapixels, aspect ratio and pixel density",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "design-layout"
  },
  {
    "id": "scientific-calculator",
    "name": "Scientific Calculator",
    "description": "Trigonometry, logs, powers, factorials and history",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "simple-interest",
    "name": "Simple Interest",
    "description": "Interest on a principal without compounding",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "sip-calculator",
    "name": "SIP Calculator",
    "description": "Future value of a monthly investment plan",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "inflation-calculator",
    "name": "Inflation Calculator",
    "description": "Future cost and purchasing power over time",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "savings-goal",
    "name": "Savings Goal Calculator",
    "description": "How long until you reach a savings target",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "rule-of-72",
    "name": "Rule of 72",
    "description": "Years for an investment to double",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "unit-price",
    "name": "Unit Price Comparison",
    "description": "Which pack is better value per gram, ml or piece",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "vat-calculator",
    "name": "VAT / GST / Sales Tax",
    "description": "Add or remove tax from a price",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "average-calculator",
    "name": "Average Calculator",
    "description": "Mean, sum and count of a list of numbers",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "weighted-average",
    "name": "Weighted Average",
    "description": "Average where each value has a weight",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "prime-checker",
    "name": "Prime Number Checker",
    "description": "Is it prime? Prime factorization and the next prime",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "gcd-lcm",
    "name": "GCD & LCM Calculator",
    "description": "Greatest common divisor and least common multiple",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "factorial-calculator",
    "name": "Factorial Calculator",
    "description": "Exact n! for large numbers",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "exponent-calculator",
    "name": "Exponent & Root Calculator",
    "description": "Powers and nth roots",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "logarithm-calculator",
    "name": "Logarithm Calculator",
    "description": "log in any base, ln and log₂",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "modulo-calculator",
    "name": "Modulo Calculator",
    "description": "Modulo vs. remainder, and the integer quotient",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "quadratic-solver",
    "name": "Quadratic Equation Solver",
    "description": "Real and complex roots of ax² + bx + c",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "fraction-calculator",
    "name": "Fraction Calculator",
    "description": "Add, subtract, multiply and divide fractions",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "split-bill",
    "name": "Split Bill Calculator",
    "description": "Split a bill and tip between people",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "proportion-calculator",
    "name": "Proportion Calculator",
    "description": "Solve a : b = c : x and simplify ratios",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "mortgage-calculator",
    "name": "Mortgage Calculator",
    "description": "Monthly payment, total interest and amortization",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "biz-finance"
  },
  {
    "id": "world-clock",
    "name": "World Clock",
    "description": "Current time across cities and time zones",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "wifi-qr",
    "name": "Wi-Fi QR Code",
    "description": "Let guests join your Wi-Fi by scanning",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "files-qr"
  },
  {
    "id": "vcard-qr",
    "name": "Contact QR Code (vCard)",
    "description": "A scannable business card",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "files-qr"
  },
  {
    "id": "qr-scanner",
    "name": "QR Code Scanner",
    "description": "Read QR codes from images, screenshots or your camera",
    "categories": [
      "utilities"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp"
    ],
    "engine": "files-qr"
  },
  {
    "id": "barcode-generator",
    "name": "Barcode Generator",
    "description": "Code 128, EAN-13, UPC-A, EAN-8 and Code 39",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "files-qr"
  },
  {
    "id": "ean-barcode",
    "name": "EAN-13 Barcode",
    "description": "Retail product barcodes with automatic check digit",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "files-qr"
  },
  {
    "id": "upc-barcode",
    "name": "UPC-A Barcode",
    "description": "US/Canada retail barcodes",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "files-qr"
  },
  {
    "id": "week-number",
    "name": "Week Number",
    "description": "ISO week number, day of year and week date ranges",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "iso-8601-formatter",
    "name": "ISO 8601 Formatter",
    "description": "A date in ISO 8601, RFC 2822, Unix and more",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "relative-time",
    "name": "Relative Time",
    "description": "“3 days ago” or “in 2 hours” for any date",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "countdown-timer",
    "name": "Countdown",
    "description": "Live countdown to (or time since) any date",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-timers"
  },
  {
    "id": "duration-calculator",
    "name": "Duration Calculator",
    "description": "Add durations like 1h 30m + 2:20:00, convert to ISO 8601",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "working-days",
    "name": "Working Days Calculator",
    "description": "Business days between dates, skipping weekends and holidays",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "add-days",
    "name": "Add / Subtract Days",
    "description": "The date N days before or after another",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "dev-time"
  },
  {
    "id": "random-number",
    "name": "Random Number Generator",
    "description": "Secure random numbers in any range, unique or sorted",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-random"
  },
  {
    "id": "random-color",
    "name": "Random Color Generator",
    "description": "Random colors with HEX, RGB and HSL",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "design-color"
  },
  {
    "id": "random-name",
    "name": "Random Name Generator",
    "description": "Made-up names and usernames for testing",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-random"
  },
  {
    "id": "random-picker",
    "name": "Random Picker",
    "description": "Pick winners or shuffle a list fairly",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-random"
  },
  {
    "id": "dice-roller",
    "name": "Dice Roller & Coin Flip",
    "description": "Roll any dice (d4–d100) or flip a coin",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-random"
  },
  {
    "id": "roman-numerals",
    "name": "Roman Numeral Converter",
    "description": "Numbers to Roman numerals and back (1–3999)",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "number-to-words",
    "name": "Number to Words",
    "description": "Write any number out in English words",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "amount-in-words",
    "name": "Amount in Words (Cheque Writer)",
    "description": "Money amounts written out for cheques and invoices",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "util-math"
  },
  {
    "id": "stopwatch",
    "name": "Stopwatch",
    "description": "Precise stopwatch with lap times",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-timers"
  },
  {
    "id": "timer",
    "name": "Countdown Timer",
    "description": "Minutes-and-seconds timer with an alarm",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-timers"
  },
  {
    "id": "pomodoro-timer",
    "name": "Pomodoro Timer",
    "description": "Focus and break rounds (25/5/15) with sound",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-timers"
  },
  {
    "id": "bmi-calculator",
    "name": "BMI Calculator",
    "description": "Body mass index and the healthy weight range for your height",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "calorie-calculator",
    "name": "Calorie Calculator (TDEE)",
    "description": "Daily calories to maintain, lose or gain weight",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "age-calculator",
    "name": "Age Calculator",
    "description": "Exact age in years, months and days, and the next birthday",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "fuel-cost-calculator",
    "name": "Fuel Cost Calculator",
    "description": "Trip fuel cost from distance, economy and price",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "electricity-cost-calculator",
    "name": "Electricity Cost Calculator",
    "description": "Running cost of a device per day, month and year",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "pace-calculator",
    "name": "Running Pace Calculator",
    "description": "Pace, speed and race-time predictions",
    "categories": [
      "utilities"
    ],
    "accepts": [],
    "engine": "util-life"
  },
  {
    "id": "tone-generator",
    "name": "Tone Generator",
    "description": "Sine, square, saw and triangle tones at any frequency",
    "categories": [
      "utilities",
      "media"
    ],
    "accepts": [],
    "engine": "media-synth"
  },
  {
    "id": "noise-generator",
    "name": "White / Pink / Brown Noise",
    "description": "Noise for focus, sleep or acoustic testing",
    "categories": [
      "utilities",
      "media"
    ],
    "accepts": [],
    "engine": "media-synth"
  },
  {
    "id": "metronome",
    "name": "Metronome",
    "description": "Accurate clicks with accents, 30–260 BPM",
    "categories": [
      "utilities",
      "media"
    ],
    "accepts": [],
    "engine": "util-timers"
  },
  {
    "id": "salary-calculator",
    "name": "Hourly ↔ Annual Salary",
    "description": "Convert between hourly, weekly, monthly and yearly pay",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "roi-calculator",
    "name": "ROI Calculator",
    "description": "Return on investment, with annualized return",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "freelance-rate-calculator",
    "name": "Freelance Rate Calculator",
    "description": "Hourly and day rate from your income goal, costs and tax",
    "categories": [
      "utilities",
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "invoice-generator",
    "name": "Invoice Generator",
    "description": "Professional invoices with line items, tax and discounts, saved as PDF",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "receipt-generator",
    "name": "Receipt Generator",
    "description": "Payment receipts as printable PDFs",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "quote-generator",
    "name": "Quote / Estimate Generator",
    "description": "Price quotes with validity dates",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "bill-generator",
    "name": "Simple Bill Generator",
    "description": "A quick bill for a customer",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "expense-report",
    "name": "Expense Report",
    "description": "Itemized expenses for reimbursement",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "packing-slip",
    "name": "Packing Slip",
    "description": "Shipment contents without prices",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "profit-margin",
    "name": "Profit Margin Calculator",
    "description": "Margin, markup and profit from cost and price",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "markup-calculator",
    "name": "Markup Calculator",
    "description": "Selling price from cost and markup",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "break-even-calculator",
    "name": "Break-even Calculator",
    "description": "Units and revenue needed to cover costs",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "revenue-calculator",
    "name": "Revenue Calculator",
    "description": "Revenue now and projected with monthly growth",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "commission-calculator",
    "name": "Commission Calculator",
    "description": "Sales commission and total earnings",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "roas-calculator",
    "name": "ROAS Calculator",
    "description": "Return on ad spend",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "conversion-rate",
    "name": "Conversion Rate Calculator",
    "description": "Conversions as a share of visitors",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "ctr-calculator",
    "name": "CTR Calculator",
    "description": "Click-through rate from impressions and clicks",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "cpm-calculator",
    "name": "CPM Calculator",
    "description": "Cost per thousand impressions",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "cpc-calculator",
    "name": "CPC Calculator",
    "description": "Cost per click",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-metrics"
  },
  {
    "id": "invoice-hours",
    "name": "Timesheet to Invoice",
    "description": "Turn hours × rate into an invoice",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "purchase-order",
    "name": "Purchase Order Generator",
    "description": "Purchase orders to send to suppliers",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "proforma-invoice",
    "name": "Proforma Invoice",
    "description": "A preliminary invoice for quotes and customs",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "credit-note",
    "name": "Credit Note",
    "description": "Credit notes for refunds and invoice corrections",
    "categories": [
      "business"
    ],
    "accepts": [],
    "engine": "biz-invoice"
  },
  {
    "id": "social-image-maker",
    "name": "Social Image Maker",
    "description": "Post images for every platform, photo, background, headline",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "social-character-counter",
    "name": "Social Character Counter",
    "description": "Live limits for X, Instagram, LinkedIn, TikTok, YouTube, SEO and SMS",
    "categories": [
      "social"
    ],
    "accepts": [],
    "engine": "text-analyze"
  },
  {
    "id": "caption-formatter",
    "name": "Caption Formatter",
    "description": "Instagram-safe line breaks and tidy hashtags",
    "categories": [
      "social"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "social-image-resizer",
    "name": "Social Image Resizer",
    "description": "Fit a photo to any platform size with safe areas",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "instagram-post-image",
    "name": "Instagram Post (1080×1080)",
    "description": "Square posts",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "instagram-story-image",
    "name": "Instagram Story (1080×1920)",
    "description": "Stories and Reels covers with safe areas",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "x-post-image",
    "name": "X / Twitter Post Image (1600×900)",
    "description": "In-feed images that don’t get cropped",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "x-header-image",
    "name": "X / Twitter Header (1500×500)",
    "description": "Profile header with avatar overlap guide",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "linkedin-post-image",
    "name": "LinkedIn Post (1200×627)",
    "description": "Feed images and article covers",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "linkedin-banner-image",
    "name": "LinkedIn Banner (1584×396)",
    "description": "Profile background banner",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "youtube-thumbnail-image",
    "name": "YouTube Thumbnail (1280×720)",
    "description": "Bold thumbnails with big readable text",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "youtube-banner-image",
    "name": "YouTube Banner (2560×1440)",
    "description": "Channel art with the TV/desktop/mobile safe area",
    "categories": [
      "social"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "profile-picture-maker",
    "name": "Profile Picture Maker",
    "description": "Square or round avatars from any photo",
    "categories": [
      "social"
    ],
    "accepts": [
      "*"
    ],
    "engine": "image-studio-social"
  },
  {
    "id": "line-break-formatter",
    "name": "Line Break Formatter",
    "description": "Keep blank lines in Instagram and LinkedIn posts",
    "categories": [
      "social"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "hashtag-formatter",
    "name": "Hashtag Formatter",
    "description": "Turn words into clean, unique #CamelCase hashtags",
    "categories": [
      "social"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "thread-splitter",
    "name": "Thread Splitter",
    "description": "Split long text into numbered posts for X, Threads, Bluesky or Mastodon",
    "categories": [
      "social"
    ],
    "accepts": [],
    "engine": "text-transform"
  },
  {
    "id": "password-generator",
    "name": "Password Generator",
    "description": "Strong random passwords with entropy estimate",
    "categories": [
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "passphrase-generator",
    "name": "Passphrase Generator",
    "description": "Memorable multi-word passphrases",
    "categories": [
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "exif-viewer",
    "name": "EXIF Viewer",
    "description": "See exactly what your photos reveal",
    "categories": [
      "security"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-exif"
  },
  {
    "id": "exif-remover",
    "name": "EXIF Remover",
    "description": "Remove location and camera data from photos",
    "categories": [
      "security"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-exif"
  },
  {
    "id": "jwt-inspect",
    "name": "Token Inspector",
    "description": "Check a JWT’s claims and expiry before using it",
    "categories": [
      "security"
    ],
    "accepts": [],
    "engine": "dev-jwt"
  },
  {
    "id": "random-hex",
    "name": "Random Hex Generator",
    "description": "Secure random hexadecimal strings",
    "categories": [
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "random-base64",
    "name": "Random Base64 / Key Generator",
    "description": "Secure random bytes as hex, Base64 and Base64URL",
    "categories": [
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "pin-generator",
    "name": "PIN Generator",
    "description": "Random numeric PINs",
    "categories": [
      "security"
    ],
    "accepts": [],
    "engine": "sec-gen"
  },
  {
    "id": "audio-inspector",
    "name": "Audio Inspector",
    "description": "Format, duration, sample rate, tags and waveform",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-trimmer",
    "name": "Audio Trimmer",
    "description": "Cut a section of audio and save it as WAV",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "video-frames",
    "name": "Video Frame Extractor",
    "description": "Save frames at any time or interval as images",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-trim",
    "name": "Trim Video",
    "description": "Cut a clip out of a video and save it (re-encoded in real time)",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "audio-waveform",
    "name": "Waveform Viewer",
    "description": "Render a waveform image for any audio file",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "video-inspector",
    "name": "Video Metadata",
    "description": "Duration, resolution and frame preview",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-thumbnails",
    "name": "Video Thumbnails",
    "description": "A grid of evenly spaced thumbnails from a video",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-to-gif",
    "name": "Video to GIF",
    "description": "Turn a short clip into an animated GIF",
    "categories": [
      "media"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "media-video"
  },
  {
    "id": "audio-spectrogram",
    "name": "Audio Spectrogram",
    "description": "See frequencies over time; find the dominant pitch",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "extract-audio",
    "name": "Extract Audio from Video",
    "description": "Save a video’s soundtrack as WAV (trim and fade optional)",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-volume",
    "name": "Change Audio Volume",
    "description": "Make audio louder or quieter, with fades",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-fade",
    "name": "Audio Fade In / Out",
    "description": "Add smooth fades to a clip",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "video-crop",
    "name": "Crop Video",
    "description": "Crop to 1:1, 9:16, 4:5 or 16:9",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-compress",
    "name": "Compress Video",
    "description": "Smaller video by lowering resolution and bitrate",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-resize",
    "name": "Resize Video",
    "description": "Scale a video down to any size",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "mute-video",
    "name": "Remove Audio from Video",
    "description": "A silent copy of your video",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "gif-maker-media",
    "name": "Images to GIF",
    "description": "Turn a set of images into an animated GIF",
    "categories": [
      "media"
    ],
    "accepts": [
      ".png",
      ".jpg",
      ".jpeg",
      ".webp",
      ".gif",
      ".bmp"
    ],
    "engine": "image-grid-stitch"
  },
  {
    "id": "screen-recorder",
    "name": "Screen Recorder",
    "description": "Record your screen, a window or a tab, with mic and system audio",
    "categories": [
      "media"
    ],
    "accepts": [],
    "engine": "media-recorder"
  },
  {
    "id": "webcam-recorder",
    "name": "Webcam Recorder",
    "description": "Record video from your camera and microphone",
    "categories": [
      "media"
    ],
    "accepts": [],
    "engine": "media-recorder"
  },
  {
    "id": "voice-recorder",
    "name": "Voice Recorder",
    "description": "Record audio from your microphone, save as WebM/M4A or WAV",
    "categories": [
      "media"
    ],
    "accepts": [],
    "engine": "media-recorder"
  },
  {
    "id": "audio-speed",
    "name": "Change Audio Speed",
    "description": "Speed up or slow down audio (pitch follows, like a tape)",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-tempo",
    "name": "Change Tempo (Keep Pitch)",
    "description": "Faster or slower audio without the chipmunk effect",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-pitch",
    "name": "Pitch Shifter",
    "description": "Shift pitch up or down in semitones, keeping the length",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "reverse-audio",
    "name": "Reverse Audio",
    "description": "Play a recording backwards",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "normalize-audio",
    "name": "Normalize Audio",
    "description": "Raise the level so the loudest peak hits a target",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "remove-silence",
    "name": "Remove Silence",
    "description": "Cut long pauses and trim silent starts and ends",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "stereo-to-mono",
    "name": "Stereo ↔ Mono",
    "description": "Mix to mono, duplicate to stereo, swap or extract channels",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-converter",
    "name": "Audio to WAV Converter",
    "description": "Convert MP3, M4A, Ogg, FLAC or video audio to WAV (16/24/32-bit, any sample rate)",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "audio-joiner",
    "name": "Audio Joiner",
    "description": "Merge several audio files into one, with gaps or crossfades",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp3",
      ".wav",
      ".ogg",
      ".m4a",
      ".webm"
    ],
    "engine": "media-audio"
  },
  {
    "id": "frequency-sweep",
    "name": "Frequency Sweep",
    "description": "A tone gliding from low to high, test speakers and hearing",
    "categories": [
      "media"
    ],
    "accepts": [],
    "engine": "media-synth"
  },
  {
    "id": "binaural-beats",
    "name": "Binaural Beats",
    "description": "Slightly different tones in each ear (headphones)",
    "categories": [
      "media"
    ],
    "accepts": [],
    "engine": "media-synth"
  },
  {
    "id": "dtmf-generator",
    "name": "DTMF Tone Generator",
    "description": "Telephone keypad tones for any number",
    "categories": [
      "media"
    ],
    "accepts": [],
    "engine": "media-synth"
  },
  {
    "id": "video-rotate",
    "name": "Rotate / Flip Video",
    "description": "Turn a sideways video upright or mirror it",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-speed",
    "name": "Change Video Speed",
    "description": "Speed up or slow down a video (audio pitch is kept)",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  },
  {
    "id": "video-converter",
    "name": "Video Converter (WebM / MP4)",
    "description": "Re-encode a video to WebM or MP4, whatever this browser can encode",
    "categories": [
      "media"
    ],
    "accepts": [
      ".mp4",
      ".webm",
      ".mov"
    ],
    "engine": "media-video"
  }
];
