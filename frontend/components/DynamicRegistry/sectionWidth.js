// A section's width as a percent of the row, e.g. 66. Defaults to the full row.
export const sectionWidth = (width) => {
    const percent = parseFloat(width)
    return percent > 0 && percent <= 100 ? percent / 100 : 1
}
