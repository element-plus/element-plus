---
title: QRCode
lang: en-US
---

# QRCode ^(2.14.10)

Generate a QR code from text or a URL.

## Basic Usage

Pass the content to encode as `value`. An empty value or one that exceeds the QR code's capacity leaves the pattern blank.

:::demo

qr-code/basic

:::

## With an Icon

Pass an image URL to `icon` to place it in the center of the QR code. The component may reduce `icon-size` based on the QR matrix and error correction level to limit how much of the code the icon covers. Use a small icon and `error-level="H"` to help scanners read the code around the image.

Some QR codes have a 5×5 alignment pattern at the center. When it overlaps the icon, the component keeps the pattern visible so scanners can use it to locate the modules.

:::demo

qr-code/icon

:::

## Size

Use `size` to set the width and height in pixels. The size includes the four-module white margin around the code.

:::demo

qr-code/size

:::

## Error Correction

Use `error-level` to control how much damage the code can tolerate. A higher level uses more space for error correction and leaves less room for data.

:::demo

qr-code/error-level

:::

## Status

Use `loading` while requesting a code and `scanned` after the application receives confirmation of a scan. Set `status` to `expired` when the current code expires. The expired state shows a refresh button. Handle `refresh` to obtain a new `value` and set `status` back to `active` when the new value is ready.

At sizes below 48 px, the built-in status view shows a single icon. When the code expires, the entire square acts as the refresh button.

:::demo

qr-code/expired

:::

## Custom Colors

Use `color` for the QR pattern and `bg-color` for its background, including the quiet zone. Choose a dark foreground and a light background so the code is easy to scan.

:::demo

qr-code/colors

:::

## API

### Attributes

| Name               | Description                                                | Type                                                     | Default                 |
| ------------------ | ---------------------------------------------------------- | -------------------------------------------------------- | ----------------------- |
| value ^(required)  | Text or URL to encode                                      | ^[string]                                                | —                       |
| size               | Width and height in pixels, including the white margin     | ^[number]                                                | `160`                   |
| icon               | URL of the image displayed in the center                   | ^[string]                                                | —                       |
| icon-size          | Width and height of the center image in pixels             | ^[number]                                                | `40`                    |
| color              | Foreground CSS color of the QR code                        | ^[string]                                                | `#000`                  |
| bg-color           | Background CSS color of the QR code                        | ^[string]                                                | `#fff`                  |
| error-level        | Error correction level, from lowest (`L`) to highest (`H`) | ^[enum]`'L' \| 'M' \| 'Q' \| 'H'`                        | `'M'`                   |
| status             | Display state controlled by the application                | ^[enum]`'active' \| 'expired' \| 'loading' \| 'scanned'` | `'active'`              |
| aria-label ^(a11y) | Accessible name for the QR code image                      | ^[string]                                                | Localized QR code label |

### Events

| Name    | Description                                   | Type                    |
| ------- | --------------------------------------------- | ----------------------- |
| refresh | Triggers when the refresh button is activated | ^[Function]`() => void` |

### Slots

| Name   | Description        | Type                                                                                          |
| ------ | ------------------ | --------------------------------------------------------------------------------------------- |
| status | Custom status view | ^[object]`{ status: 'loading' \| 'expired' \| 'scanned', text: string, refresh: () => void }` |
