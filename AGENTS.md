<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep message drafts in React state and exports explicitly demo-labeled; this workspace simulates messages and never sends transactions.
- Keep message serialization in a browser-safe shared module and the phone preview separate from the editor; edits and exports must use the same draft.
- Export preview images entirely in the browser from the isolated phone element so downloaded PNG and JPEG files match the active draft without server storage.
