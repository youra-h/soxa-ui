# Angular — кэширование spread в `[so-attributes]`

[Задача #1092](https://github.com/youra-h/soxa-ui/issues/1092) · 31 декабря 2026 г. · `9b1652f1b` · Angular 22.2.3

**Сохраняем spread в шаблонах.** Пока ссылки на слои прежние, Angular возвращает
готовый объект. За 20 принудительных проверок каждого представления ни одна из
девяти привязок не вызвала повторную сборку объекта или раскладку атрибутов.

## Результаты

В каждой ячейке указано число вызовов `TElementAttributes.set` / `sumLayers()`
на одном элементе за весь этап. Первичная отрисовка и подготовка исключены.
При замене менялась только ссылка на последний слой. В последнем столбце
новый объект содержал те же значения, что и предыдущий.

| Компонент и узел                          | Слои в порядке spread                                 | 20 проверок | Замена слоя | Равная копия |
| ----------------------------------------- | ----------------------------------------------------- | ----------- | ----------- | ------------ |
| Select, панель                            | `panelDataset`, `dismiss_ownerAttribute`              | 0 / 0       | 1 / 1       | 1 / 1        |
| NumberInput, поле                         | `inputAttrs`, `aria`, `inputAria`                     | 0 / 0       | 1 / 1       | 1 / 1        |
| NumberInput, уменьшение                   | `decrementAria`, `decrementDataset`                   | 0 / 0       | 1 / 1       | 1 / 1        |
| NumberInput, увеличение                   | `incrementAria`, `incrementDataset`                   | 0 / 0       | 1 / 1       | 1 / 1        |
| DateInput, первый редактируемый сегмент   | `attrs`, `aria`, `dataset`                            | 0 / 0       | 1 / 1       | 1 / 1        |
| DatePicker, кнопка                        | `triggerAria`, `triggerDataset`                       | 0 / 0       | 1 / 1       | 1 / 1        |
| DatePicker, панель                        | `panelAria`, `panelDataset`, `dismiss_ownerAttribute` | 0 / 0       | 1 / 1       | 1 / 1        |
| MenuButton, кнопка                        | `triggerAria`, `triggerDataset`                       | 0 / 0       | 1 / 1       | 1 / 1        |
| MenuButton, панель из `menuPanelTemplate` | `aria`, `dismiss_ownerAttribute`                      | 0 / 0       | 1 / 1       | 1 / 1        |

В выводе `ngc` у шести привязок с двумя слоями стоит `ɵɵpureFunction2`,
у трёх с тремя слоями — `ɵɵpureFunction3`. Например, у поля NumberInput
компилятор вынес spread в функцию и передал ей три отдельных аргумента.

```js
const _c0 = (a0, a1, a2) => ({ ...a0, ...a1, ...a2 })
// ...
i0.ɵɵpureFunction3(
  22,
  _c0,
  ctx.state()['inputAttrs'],
  ctx.state()['aria'],
  ctx.state()['inputAria'],
)
```

## Как проверить

[Спецификация](../packages/ui/angular/__tests__/attributes-spread.spec.ts)
монтирует компоненты через TestBed в jsdom. Для изоляции одного изменения
тест подставляет в `state()` снимок с контрольными атрибутами. У DateInput
сохраняет ключ сегмента. В каждом вызове `ChangeDetectorRef.detectChanges()`
тест проверяет чтение последнего аргумента, чтобы исключить пропуск
представления из-за `OnPush`.

- Геттер атрибута первого слоя считает выполнения spread. Его показания
  совпали с числами для `set` в таблице.
- Вызовы `set` считает шпион на раскладчике выбранного элемента.
  Для `sumLayers()` используется косвенный счётчик. Функция один раз за
  проход читает перечисляемое свойство отдельного слоя `plugins` через
  [`Object.entries(layer)`](../packages/ui/angular/src/adapter/runtime/root-attributes.ts).
- На общем имени выигрывает последний слой. После его замены возвращается
  значение первого слоя и исчезает устаревший `aria-describedby`. Отдельный
  тест меняет публичный вход `value` у NumberInput без подмены состояния.
  Атрибут `aria-valuenow` меняется с `12` на `34` и исчезает при очистке.

Из корня репозитория в PowerShell можно повторить замер и получить JavaScript
шаблонов в отдельном временном каталоге.

```powershell
npm run test --workspace=@soxa-ui/angular -- --include=__tests__/attributes-spread.spec.ts
npx ngc -p packages/ui/angular/tsconfig.spec.json --outDir "$env:TEMP\soxa-1092-ngc" --rootDir . --sourceMap false
npm run test:angular
```

Замер показывает работу привязок при заданных ссылках. Частота, с которой
конкретное приложение меняет сами слои, зависит от его сценария.
