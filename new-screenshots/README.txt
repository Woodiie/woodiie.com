HOW TO ADD SCREENSHOTS
======================

Make a folder in here, put the original screenshots in it, and double-click
update-site.bat. Then commit and push in GitHub Desktop.


NEW CARD
  new-screenshots/Airship Port (2022)/        <- the card's title and year
      cover.png                               <- shown on the card
      2022-05-01_18.20.11.png

  A file whose name starts with "cover" comes first. Without a year in the
  folder name, the date in the screenshot names is used.
  Afterwards, open builds.js to add a note and tags, or to change the glow.


MORE PHOTOS ON A CARD
  Name the folder after the card, e.g. new-screenshots/Airship Port/


NEW PAGE (like Riftwood Mansion)
  Put folders inside the folder. Each one becomes a section:
  new-screenshots/Frost Keep (2026)/
      1 - Main Gate/
      2 - Throne Room/

  A file you've named yourself gets its name as caption
  ("A very cold throne.png"). Normal screenshot names give no caption.
  Everything can be changed later in the new ...-data.js file.


MORE PHOTOS ON A PAGE
  new-screenshots/Riftwood Mansion/Grand Hall/
  A section that doesn't exist yet is added at the bottom.


GOOD TO KNOW
  - Your screenshots are moved to new-screenshots/done/ and never deleted.
    Nothing in this folder except this file goes to GitHub.
  - Also run update-site.bat after editing builds.js, a ...-data.js file,
    index.html, the style or the footer (tools/parts/footer.html).
    It updates the photo links and previews.
  - It needs Python: https://www.python.org/downloads/
