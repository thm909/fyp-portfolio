export interface Element {

  id: string;

  type: 'text' | 'image' | 'rect';

  x: number;
  y: number;

  width?: number;
  height?: number;

  value?: string;   // text 内容
  src?: string;     // image url

  fontSize?: number;
  color?: string;

  radius?: number;

}
