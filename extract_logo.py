import fitz

def extract_logo():
    try:
        doc = fitz.open("Pearl with R.pdf")
        page = doc.load_page(0)
        # alpha=True for transparent background
        pix = page.get_pixmap(alpha=True, dpi=300)
        pix.save("webapp/assets/img/logo.png")
        print("Logo saved successfully.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    extract_logo()
