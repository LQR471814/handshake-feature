# Handshake Feature: Search by company attributes & filter improvements

[Live Demo](https://sid-handshake-feature.netlify.app/)

1. You can now search by company size, industry, and others...
2. Filters tab now exists as a third column on desktop layouts.
3. Filters have been divided into tabs.

This prototype implements the new filtering logic and layout with
some fake job postings on the jobs page.

![Screenshot](assets/image-20261222-110240.png)

## Feature Reasoning

1. Search by employer attribute:
   - Currently impossible but desirable, suppose one wants to look
     for "small companies in my area", or only at "big
     multinationals".
2. Filter tabs:
   - The total amount of filters (especially with this addition)
     can also overwhelm the user, therefore filters have been
     categorized into three tabs.
3. Filter layout:
   - It is also preferable to have the filters occupy a third
     column on the page for wide desktops, making use of the empty
     space and saving the user from having to expand and hide the
     filters tab frequently.

## Development

```sh
npm install
npm run dev
# open http://localhost:5173
```

- Tools used:
   - Codex, Pi (harness)
- How I used AI:
   - To copy the design, based off the reference image.
   - To implement the feature, setup testing, and refactor.
- AI Rules:
   - Add as much automated feedback and verification as possible
      - Each error becomes a test
   - Concision is a virtue:
     - By extension, don't write things intended for humans with
       AI
   - Test thoroughly
   - Look at the code, at least a little bit, for it will need to
     be maintained
- AI Output:
   - I modified the initial AI implementation significantly (which
     had all the logic in one giant `main.tsx`), refactoring it
     out into separate modules and setting up structure to manage
     complexity.
- Code choices:
   - Job list managed with a virtual scroll to avoid DOM lag
- Assumptions made:
   - Most of the assumptions have to do with exactly how the data
     model and filtering logic is implemented. I haven't
     exhaustively tested the exact behavior of handshake filters,
     but they seem to act reasonably enough.

