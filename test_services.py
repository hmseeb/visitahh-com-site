"""Check that every service appears as a card, a footer link, and a contact-form option."""
import re
from pathlib import Path

HTML = Path(__file__).with_name("index.html").read_text()

SERVICES = [
    "Health Assessments",
    "Medication Management",
    "Wound Care",
    "Chronic Disease Management",
    "Physical Therapy",
    "Occupational Therapy",
    "Social Worker",
]


def section(start, end):
    return HTML[HTML.index(start):HTML.index(end)]


def main():
    cards = section('<div class="services-grid">', "<!-- /.services-grid -->")
    footer = section("<h4>Services</h4>", "<h4>Company</h4>")
    form = section('<select id="service"', "</select>")

    for name in SERVICES:
        assert f'class="service-card-title">{name}<' in cards, f"no service card: {name}"
        assert f">{name}</a>" in footer, f"not in footer services list: {name}"
        assert f">{name}</option>" in form, f"not in contact form dropdown: {name}"

    ids = re.findall(r'aria-labelledby="svc(\d+)-title"', cards)
    assert ids == [str(n) for n in range(1, len(SERVICES) + 1)], f"card ids out of order: {ids}"
    print(f"ok: {len(SERVICES)} services present in cards, footer, and form")


if __name__ == "__main__":
    main()
