# Pagination page picker

## Who is affected

Applications that use `Pagination` can now open a page picker when the page
window contains an ellipsis. Existing Pagination markup and bindings continue
to work.

## Before

The ellipsis indicated a gap in the visible page numbers.

## After

Activate an ellipsis to choose a hidden page or enter a page number directly.
Set `pickerPageSize` to change the number of hidden pages listed per group.
It defaults to 12. Existing custom locale dictionaries use the built-in
fallbacks for any picker labels they omit.

Custom themes can style the picker using the documented `so-pagination__picker`
parts. The current page button uses `data-selected`. The group navigation
buttons use `data-unavailable`.

## Verification

With enough pages to show an ellipsis, focus it and press Enter. Choose a hidden
page and check that the existing value binding updates. Reopen the picker,
enter a valid hidden page number, and check that focus returns to Pagination
after the jump.
