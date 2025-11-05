import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
    name: "beautifyEnum",
    standalone: false
})
export class BeautifyEnumPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) return value;
    const v = value
      .toLowerCase() /* .replaceAll("_", " ") */
      .replace("_", " ")
      .replace("_", " ")
      .replace("_", " ");
    return v.charAt(0).toUpperCase() + v.slice(1);
  }
}
