import fitz
import os

def render_pdf_pages_to_images(pdf_path, output_dir, prefix):
    try:
        doc = fitz.open(pdf_path)
        for i in range(len(doc)):
            page = doc.load_page(i)
            # Check if page has text. If it doesn't, it's mostly an image.
            # Render all pages to be safe and use them in HTML as needed.
            pix = page.get_pixmap(dpi=150) # Higher DPI for better quality
            output_path = os.path.join(output_dir, f"{prefix}_page_{i+1}.png")
            pix.save(output_path)
            print(f"Saved {output_path}")
        doc.close()
    except Exception as e:
        print(f"Error processing {pdf_path}: {e}")

if __name__ == "__main__":
    if not os.path.exists("webapp/assets/img/gents"):
        os.makedirs("webapp/assets/img/gents")
    if not os.path.exists("webapp/assets/img/ladies"):
        os.makedirs("webapp/assets/img/ladies")
        
    render_pdf_pages_to_images("pearl broucher Gents menu 01.pdf", "webapp/assets/img/gents", "gents")
    render_pdf_pages_to_images("pearl broucher Ladies menu.pdf", "webapp/assets/img/ladies", "ladies")
