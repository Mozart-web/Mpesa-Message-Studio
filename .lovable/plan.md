# Image export and Android status styles

Add image export controls and customizable Android status-bar icon sets to the existing message workspace.

- Add PNG and JPEG download actions that capture the phone preview exactly as currently edited.
- Add a device-style selector with several recognizable Android-inspired status bars (such as Pixel, Samsung, Xiaomi, and OnePlus), including distinct signal, Wi-Fi, battery, and time arrangements.
- Keep the selected style in the same editable draft so reset and all exports stay consistent.
- Retain a compact, unobtrusive demo marker in the preview and generated images; this safeguard will not be removable.
- Preserve the existing JSON export and all current editing behavior.
- Verify downloads, device switching, and the desktop and mobile layouts in the running preview.

## Technical details

Use a DOM-to-image browser library to export the isolated phone preview at high resolution. Model the status style as a typed draft option and render each icon set within the existing preview component. Record the new browser-only export approach in the project architecture notes.
