export * from './focus'
export * from './names'
// Из поиска текущей страницы наружу — только правило узла фокуса: его называет
// дескриптор Pagination (`focusTarget` плагина действия)
export { currentPageOf } from './current'
export { requestPaginationPage, submitPaginationPage } from './submit'
