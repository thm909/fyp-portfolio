import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  ChangeDetectorRef,
  AfterViewInit,
  AfterViewChecked,
  HostListener
} from '@angular/core';

import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PortfolioService } from '../../services/portfolio.service';

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

// Define structures for custom professional alerts/modals
interface SystemModal {
  visible: boolean;
  type: 'info' | 'warning' | 'danger' | 'success';
  title: string;
  message: string;
  showConfirm: boolean;
  onConfirm?: () => void;
}

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editor.html',
  styleUrls: ['./editor.css']
})
export class EditorComponent implements OnInit, OnDestroy, AfterViewInit, AfterViewChecked {

  @ViewChild('canvasRef') canvasRef!: ElementRef<HTMLDivElement>;
  @ViewChild('canvasWrapper') canvasWrapper!: ElementRef<HTMLDivElement>; // Captures container dimensions accurately
  @ViewChild('presentationContainer') presentationContainer!: ElementRef<HTMLDivElement>;
  @ViewChildren('editableText') editableTexts!: QueryList<ElementRef>;

  portfolio: any = null;

  // 📄 Multi-page design data structure
  design: any = {
    width: 1200,
    height: 800,
    pages: [
      { elements: [] }
    ]
  };

  currentPageIndex = 0;
  selected: any = null;
  dragging = false;
  autosaveTimer: any;

  private viewReady = false;

  // Presentation settings
  isPresenting = false;
  isReadOnly = false;

  // 📐 Workspace responsive zoom factor
  zoom = 1; // Default dimensions mapped to 1

  // Dynamic presentation parameters (Fullscreen mode)
  presentScale = 1;
  presentLeft = 0;
  presentTop = 0;

  // Presentation scaling modes: 'fit' or 'fill'
  presentationMode: 'fit' | 'fill' = 'fit';

  isPropertiesCollapsed = false;

  // Micro-interaction states for action feedback
  isShareCopied = false;
  isViewCopied = false;

  private historyStack: string[] = [];
  private historyIndex = -1;
  private renderedTextIds = new Set<string>();

  // Tracks the ID of the element currently under direct inline text-editing
  editingTextId: string | null = null;

  // ✨ Added: Built-in Custom System Modal Alert State
  systemModal: SystemModal = {
    visible: false,
    type: 'info',
    title: '',
    message: '',
    showConfirm: false
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: PortfolioService,
    private cd: ChangeDetectorRef
  ) {}

  get currentElements(): any[] {
    return this.design.pages[this.currentPageIndex]?.elements || [];
  }

  trackByElementId(index: number, el: any): any {
    return el.id ? el.id : index;
  }

  private ensureElementIds() {
    if (this.design?.pages) {
      this.design.pages.forEach((page: any) => {
        if (page.elements) {
          page.elements.forEach((el: any) => {
            if (!el.id) {
              el.id = 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
            }
          });
        }
      });
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.isPresenting) {
      switch (event.key) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          event.preventDefault();
          this.nextPage();
          return;

        case 'ArrowLeft':
        case 'PageUp':
          event.preventDefault();
          this.prevPage();
          return;

        case 'Home':
          event.preventDefault();
          this.switchPage(0);
          return;

        case 'End':
          event.preventDefault();
          this.switchPage(this.design.pages.length - 1);
          return;

        case 'Escape':
          event.preventDefault();
          this.exitPresentMode();
          return;
      }
    }

    if (this.isReadOnly) return;

    const target = event.target as HTMLElement;
    if (
      target.tagName === 'INPUT' ||
      target.tagName === 'SELECT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable ||
      target.closest('[contenteditable="true"]')
    ) {
      return;
    }

    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (this.selected) {
        event.preventDefault();
        event.stopPropagation();
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
        this.deleteSelected();
      }
    }
  }

  @HostListener('window:fullscreenchange', [])
  onFullscreenChange() {
    this.isPresenting = !!document.fullscreenElement;
    if (this.isPresenting) {
      this.selected = null;
      this.calculatePresentScale();
    } else {
      this.presentScale = 1;
      this.presentLeft = 0;
      this.presentTop = 0;
      // Triggers workspace container recalculations right after exiting full screen
      setTimeout(() => this.fitCanvas(), 0);
    }
    this.cd.detectChanges();
  }

  @HostListener('window:resize', [])
  onWindowResize() {
    if (this.isPresenting) {
      this.calculatePresentScale();
    } else {
      this.fitCanvas();
    }
  }

  // 🚀 Canvas layout fluid responsive resizing algorithm
  fitCanvas() {
    if (!this.canvasWrapper || !this.design || this.isPresenting) return;

    const wrapper = this.canvasWrapper.nativeElement;

    // Capture dimensions with a clean 80px safe respiratory padding area
    const availableWidth = wrapper.clientWidth - 80;
    const availableHeight = wrapper.clientHeight - 80;

    const scaleX = availableWidth / this.design.width;
    const scaleY = availableHeight / this.design.height;

    // Use minimum scale to keep aspect ratio bounded at max 1.0 zoom level
    this.zoom = Math.min(scaleX, scaleY, 1);
    this.cd.detectChanges();
  }

  calculatePresentScale() {
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    const canvasWidth = this.design.width || 1200;
    const canvasHeight = this.design.height || 800;

    const scaleX = screenWidth / canvasWidth;
    const scaleY = screenHeight / canvasHeight;

    if (this.presentationMode === 'fit') {
      this.presentScale = Math.min(scaleX, scaleY);
    } else {
      this.presentScale = Math.max(scaleX, scaleY);
    }

    this.presentLeft = (screenWidth - canvasWidth * this.presentScale) / 2;
    this.presentTop = (screenHeight - canvasHeight * this.presentScale) / 2;
    this.cd.detectChanges();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    setTimeout(() => this.fitCanvas(), 50);
  }

  ngAfterViewChecked(): void {
    if (!this.editableTexts) return;

    this.editableTexts.forEach(ref => {
      const node = ref.nativeElement;
      if (!node || !node.dataset) return;

      const id = node.dataset['id'];
      if (!id) return;

      // Avoid overwriting inner text when under active modification to avoid jumping cursors
      if (id === this.editingTextId) return;

      if (this.renderedTextIds.has(id)) return;

      const elements = (this.currentElements || []).filter(e => !!e);
      const el = elements.find(e => e?.id === id);

      if (!el) return;

      node.innerText = el.value || '';
      this.renderedTextIds.add(id);
    });
  }

  ngOnInit(): void {
    const currentPath = this.route.snapshot.url[0]?.path;
    if (currentPath === 'view') {
      this.isReadOnly = true;
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) return;

    this.service.getById(id).subscribe({
      next: (res: any) => {
        this.portfolio = res;
        const raw = res.designData;
        let parsed: any = null;

        try {
          parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        } catch (e) {
          console.error('JSON parse error:', e);
        }

        let loadedPages = [];
        if (parsed?.pages && Array.isArray(parsed.pages)) {
          loadedPages = structuredClone(parsed.pages);
        } else if (parsed?.elements && Array.isArray(parsed.elements)) {
          loadedPages = [{ elements: structuredClone(parsed.elements) }];
        } else {
          loadedPages = [{ elements: [] }];
        }

        this.design = {
          width: parsed?.width ?? 1200,
          height: parsed?.height ?? 800,
          pages: loadedPages
        };

        this.ensureElementIds();
        this.currentPageIndex = 0;
        this.initHistory();

        setTimeout(() => {
          this.fitCanvas();
          this.cd.detectChanges();
        }, 50);
      },
      error: err => console.error(err)
    });
  }

  ngOnDestroy(): void {
    if (this.autosaveTimer) {
      clearTimeout(this.autosaveTimer);
    }
  }

  // ================= 📄 Page Management =================

  addPage() {
    if (this.isReadOnly) return;
    this.design.pages.push({ elements: [] });
    this.currentPageIndex = this.design.pages.length - 1;
    this.selected = null;
    this.refresh();
  }

  switchPage(index: number) {
    if (index < 0 || index >= this.design.pages.length) return;
    this.currentPageIndex = index;
    this.selected = null;
    this.renderedTextIds.clear();
    setTimeout(() => {
      this.fitCanvas();
      this.cd.detectChanges();
    }, 0);
  }

  prevPage() {
    if (this.currentPageIndex > 0) {
      this.switchPage(this.currentPageIndex - 1);
    }
  }

  nextPage() {
    if (this.currentPageIndex < this.design.pages.length - 1) {
      this.switchPage(this.currentPageIndex + 1);
    }
  }

  exitPresentMode() {
    if (document.fullscreenElement) {
      document.exitFullscreen();
    }
  }

  // ✨ Upgraded: Native Alert/Confirm replaced with Elegant UI Modals
  deleteCurrentPage() {
    if (this.isReadOnly) return;

    if (this.design.pages.length <= 1) {
      this.showSystemModal(
        'warning',
        'Action Required',
        'Your canvas must contain at least one page.',
        false
      );
      return;
    }

    this.showSystemModal(
      'danger',
      'Delete Page',
      `Are you sure you want to delete Page ${this.currentPageIndex + 1}? This action is irreversible.`,
      true,
      () => {
        this.design.pages.splice(this.currentPageIndex, 1);
        if (this.currentPageIndex >= this.design.pages.length) {
          this.currentPageIndex = this.design.pages.length - 1;
        }
        this.selected = null;
        this.refresh();
      }
    );
  }

  duplicateCurrentPage() {
    if (this.isReadOnly) return;
    const currentPage = this.design.pages[this.currentPageIndex];
    const pageCopy = structuredClone(currentPage);

    if (pageCopy.elements) {
      pageCopy.elements.forEach((el: any) => {
        el.id = 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
      });
    }

    this.design.pages.splice(this.currentPageIndex + 1, 0, pageCopy);
    this.currentPageIndex = this.currentPageIndex + 1;
    this.selected = null;
    this.refresh();
  }

  onTitleChange() {
    if (this.isReadOnly || !this.portfolio) return;
    this.triggerAutosave();
  }

  // ================= 📝 Interactive Text Optimization Area =================

  editText(el: any, event: MouseEvent) {
    if (this.isReadOnly || this.isPresenting) return;
    event.stopPropagation();
    this.editingTextId = el.id;

    setTimeout(() => {
      const target = event.target as HTMLElement;
      target.focus();
      document.execCommand('selectAll', false, undefined);
    }, 0);
  }

  initText(el: any, event: FocusEvent) {
    const target = event.target as HTMLElement;
    if (target.innerText.trim() === '') {
      target.innerText = el.value || '';
    }
  }

  updateText(el: any, event: Event) {
    if (this.isReadOnly) return;
    const target = event.target as HTMLElement;
    el.value = target.innerText;
    this.triggerAutosave();
  }

  onTextBlur(el: any) {
    if (this.isReadOnly) return;
    this.editingTextId = null;
    this.renderedTextIds.delete(el.id);
    this.pushHistory();
  }

  onTextMouseDown(el: any, e: MouseEvent) {
    if (this.editingTextId === el.id) {
      return;
    }
    e.preventDefault();
    this.startDrag(el, e);
  }

  toggleProperties() {
    this.isPropertiesCollapsed = !this.isPropertiesCollapsed;
    // Recalculates canvas bounding layout right after CSS Grid animation finishes
    setTimeout(() => {
      this.fitCanvas();
      this.cd.detectChanges();
    }, 60);
  }

  // ================= Add Elements Layout =================
  addText() {
    if (this.isReadOnly) return;
    this.currentElements.push({
      id: 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
      type: 'text',
      value: 'New Text',
      x: 200,
      y: 200,
      width: 200,
      height: 45,
      fontSize: 28,
      fontFamily: 'Inter',
      color: '#1e1b4b'
    });
    this.refresh();
  }

  addRect() {
    if (this.isReadOnly) return;
    this.currentElements.push({
      id: 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
      type: 'rect',
      x: 200,
      y: 200,
      width: 200,
      height: 120,
      color: '#8b5cf6',
      radius: 12
    });
    this.refresh();
  }

  addCircle() {
    if (this.isReadOnly) return;
    this.currentElements.push({
      id: 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
      type: 'circle',
      x: 200,
      y: 200,
      width: 120,
      height: 120,
      color: '#6366f1'
    });
    this.refresh();
  }

  addImage(src: string) {
    if (this.isReadOnly) return;
    this.currentElements.push({
      id: 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
      type: 'image',
      x: 200,
      y: 200,
      width: 200,
      height: 150,
      src
    });
    this.refresh();
  }

  loadTemplate(theme: 'pink' | 'modern') {
    if (this.isReadOnly) return;
    const generateId = () => 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();

    if (theme === 'pink') {
      this.design.pages[this.currentPageIndex].elements = [
        { id: generateId(), type: 'text', value: '🌸 Pink Portfolio', x: 100, y: 80, width: 400, height: 50, fontSize: 36, fontFamily: 'Poppins', color: '#ec4899' },
        { id: generateId(), type: 'rect', x: 100, y: 180, width: 600, height: 400, color: '#fbcfe8', radius: 20 }
      ];
    } else if (theme === 'modern') {
      this.design.pages[this.currentPageIndex].elements = [
        { id: generateId(), type: 'text', value: '💎 Modern Design', x: 100, y: 80, width: 400, height: 50, fontSize: 36, fontFamily: 'Outfit', color: '#1e1b4b' },
        { id: generateId(), type: 'circle', x: 150, y: 200, width: 200, height: 200, color: '#38bdf8' }
      ];
    }
    this.selected = null;
    this.refresh();
  }

  // ✨ Upgraded: Native Alert/Confirm replaced with Elegant UI Modals
  uploadImage(event: Event) {
    if (this.isReadOnly) return;
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      this.showSystemModal(
        'warning',
        'Invalid File Type',
        'Please choose a valid image format file to upload (PNG, JPG, etc).',
        false
      );
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        this.currentElements.push({
          id: 'el_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now(),
          type: 'image',
          x: 200,
          y: 200,
          width: img.width > 300 ? 300 : img.width,
          height: img.height > 300 ? 300 : img.height,
          src: reader.result
        });
        this.refresh();
        input.value = '';
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  select(el: any) {
    if (this.isReadOnly || this.isPresenting) return;
    this.selected = el;
  }

  startDrag(el: any, e: MouseEvent) {
    if (this.isReadOnly || this.isPresenting) return;
    this.selected = el;
    this.dragging = true;

    const offsetX = e.clientX - el.x;
    const offsetY = e.clientY - el.y;

    const move = (ev: MouseEvent) => {
      if (!this.dragging) return;
      el.x = ev.clientX - offsetX;
      el.y = ev.clientY - offsetY;
    };

    const up = () => {
      this.dragging = false;
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      this.triggerAutosave();
      this.pushHistory();
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  deleteSelected() {
    if (this.isReadOnly || !this.selected) return;
    const targetToDelete = this.selected;
    this.selected = null;
    this.design.pages[this.currentPageIndex].elements = this.currentElements.filter(
      (e: any) => e !== targetToDelete
    );
    this.refresh();
  }

  private refresh() {
    this.design = structuredClone(this.design);
    this.renderedTextIds.clear();
    this.ensureElementIds();
    this.triggerAutosave();
    this.pushHistory();
    setTimeout(() => {
      this.fitCanvas();
      this.cd.detectChanges();
    }, 0);
  }

  private initHistory() {
    this.historyStack = [JSON.stringify(this.design)];
    this.historyIndex = 0;
  }

  private pushHistory() {
    if (this.historyIndex < this.historyStack.length - 1) {
      this.historyStack = this.historyStack.slice(0, this.historyIndex + 1);
    }
    this.historyStack.push(JSON.stringify(this.design));
    this.historyIndex = this.historyStack.length - 1;
  }

  undo() {
    if (this.isReadOnly) return;
    if (this.historyIndex > 0) {
      this.historyIndex--;
      this.design = JSON.parse(this.historyStack[this.historyIndex]);
      this.selected = null;
      if (this.currentPageIndex >= this.design.pages.length) {
        this.currentPageIndex = this.design.pages.length - 1;
      }
      this.triggerAutosave();
      this.design = structuredClone(this.design);
      this.renderedTextIds.clear();
      setTimeout(() => {
        this.fitCanvas();
        this.cd.detectChanges();
      }, 0);
    }
  }

  redo() {
    if (this.isReadOnly) return;
    if (this.historyIndex < this.historyStack.length - 1) {
      this.historyIndex++;
      this.design = JSON.parse(this.historyStack[this.historyIndex]);
      this.selected = null;
      if (this.currentPageIndex >= this.design.pages.length) {
        this.currentPageIndex = this.design.pages.length - 1;
      }
      this.triggerAutosave();
      this.design = structuredClone(this.design);
      this.renderedTextIds.clear();
      setTimeout(() => {
        this.fitCanvas();
        this.cd.detectChanges();
      }, 0);
    }
  }

  triggerAutosave() {
    if (this.isReadOnly || !this.portfolio?.id) return;
    clearTimeout(this.autosaveTimer);
    this.autosaveTimer = setTimeout(() => {
      this.saveDesign();
    }, 500);
  }

  saveDesign() {
    const payload = {
      ...this.portfolio,
      designData: JSON.stringify(this.design)
    };
    this.service.update(this.portfolio.id, payload)
      .subscribe({
        next: res => {
          this.portfolio = res;
          localStorage.setItem('portfolioUpdated', Date.now().toString());
        },
        error: err => console.error(err)
      });
  }

  async exportPNG() {
    if (!this.canvasRef?.nativeElement) return;
    const canvas = await html2canvas(this.canvasRef.nativeElement, {
      width: this.design.width,
      height: this.design.height,
      scale: 2,
      backgroundColor: null,
      useCORS: true
    });
    const link = document.createElement('a');
    link.download = `design-page-${this.currentPageIndex + 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  async exportPDF() {
    if (!this.canvasRef?.nativeElement) return;
    const pdf = new jsPDF({
      orientation: this.design.width > this.design.height ? 'landscape' : 'portrait',
      unit: 'px',
      format: [this.design.width, this.design.height]
    });

    const originalPageIndex = this.currentPageIndex;
    for (let i = 0; i < this.design.pages.length; i++) {
      this.currentPageIndex = i;
      this.renderedTextIds.clear();
      this.cd.detectChanges();
      await new Promise(resolve => setTimeout(resolve, 50));

      const canvas = await html2canvas(this.canvasRef.nativeElement, {
        width: this.design.width,
        height: this.design.height,
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      if (i > 0) {
        pdf.addPage([this.design.width, this.design.height], this.design.width > this.design.height ? 'landscape' : 'portrait');
      }
      pdf.addImage(imgData, 'JPEG', 0, 0, this.design.width, this.design.height);
    }

    this.currentPageIndex = originalPageIndex;
    this.renderedTextIds.clear();
    setTimeout(() => this.fitCanvas(), 10);
    this.cd.detectChanges();
    pdf.save('design-multipage.pdf');
  }

  previewPresentation() {
    const el = this.presentationContainer?.nativeElement;
    if (!el) return;

    this.selected = null;

    if (!document.fullscreenElement) {
      el.requestFullscreen?.()
        .then(() => {
          this.isPresenting = true;
          this.calculatePresentScale();
          this.cd.detectChanges();
        })
        .catch(err => console.error('Fullscreen failed:', err));
    }

    if (!this.isReadOnly && this.portfolio?.id) {
      const payload = { ...this.portfolio, designData: JSON.stringify(this.design) };
      this.service.update(this.portfolio.id, payload).subscribe({
        next: (res) => {
          this.portfolio = res;
          localStorage.setItem('portfolioUpdated', Date.now().toString());
        },
        error: (err) => console.error('Auto update failed:', err)
      });
    }
  }

  getStyle(el: any) {
    const isEditing = this.editingTextId === el.id;
    return {
      position: 'absolute',
      left: el.x + 'px',
      top: el.y + 'px',
      width: el.width ? el.width + 'px' : undefined,
      height: el.height ? el.height + 'px' : undefined,
      fontSize: el.fontSize ? el.fontSize + 'px' : undefined,
      fontFamily: el.fontFamily ? el.fontFamily : 'Inter',
      color: el.color,
      background: el.type === 'rect' || el.type === 'circle' ? el.color : 'transparent',
      borderRadius: el.type === 'circle' ? '50%' : (el.radius ? el.radius + 'px' : '0px'),
      cursor: (this.isReadOnly || this.isPresenting) ? 'default' : (isEditing ? 'text' : 'move'),
      userSelect: isEditing ? 'text' : 'none'
    };
  }

  copyShareLink() {
    if (!this.portfolio?.id) return;
    this.saveDesign();
    const link = `${window.location.origin}/editor/${this.portfolio.id}`;
    this.executeSecureCopy(link, 'share');
  }

  copyLink() {
    if (!this.portfolio?.id) return;
    this.saveDesign();
    const link = `${window.location.origin}/view/${this.portfolio.id}`;
    this.executeSecureCopy(link, 'view');
  }

  private executeSecureCopy(text: string, mode: 'share' | 'view') {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        () => this.dispatchCopySuccess(mode),
        () => this.executeFallbackCopy(text, mode)
      );
    } else {
      this.executeFallbackCopy(text, mode);
    }
  }

  private executeFallbackCopy(text: string, mode: 'share' | 'view') {
    const textArea = document.createElement('textarea');
    textArea.value = text;

    textArea.style.position = 'fixed';
    textArea.style.top = '-9999px';
    textArea.style.left = '-9999px';
    textArea.style.width = '2em';
    textArea.style.height = '2em';
    textArea.style.padding = '0';
    textArea.style.border = 'none';
    textArea.style.outline = 'none';
    textArea.style.boxShadow = 'none';
    textArea.style.background = 'transparent';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        this.dispatchCopySuccess(mode);
      } else {
        console.warn('Fallback copy failed.');
      }
    } catch (err) {
      console.error('Fallback copy exception:', err);
    }

    document.body.removeChild(textArea);
  }

  private dispatchCopySuccess(mode: 'share' | 'view') {
    if (mode === 'share') {
      this.isShareCopied = true;
      setTimeout(() => {
        this.isShareCopied = false;
        this.cd.detectChanges();
      }, 2000);
    } else {
      this.isViewCopied = true;
      setTimeout(() => {
        this.isViewCopied = false;
        this.cd.detectChanges();
      }, 2000);
    }
    this.cd.detectChanges();
  }

  resize(el: any, e: MouseEvent) {
    e.stopPropagation();
    if (this.isReadOnly || this.isPresenting) return;

    const startW = el.width || 100;
    const startH = el.height || 100;
    const startX = e.clientX;
    const startY = e.clientY;

    const move = (ev: MouseEvent) => {
      el.width = Math.max(20, startW + (ev.clientX - startX));
      el.height = Math.max(20, startH + (ev.clientY - startY));
    };

    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
      this.triggerAutosave();
      this.pushHistory();
    };

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  }

  // ================= ✨ Custom Modal Operations System =================
  showSystemModal(type: 'info' | 'warning' | 'danger' | 'success', title: string, message: string, showConfirm: boolean, onConfirm?: () => void) {
    this.systemModal = {
      visible: true,
      type,
      title,
      message,
      showConfirm,
      onConfirm
    };
    this.cd.detectChanges();
  }

  closeSystemModal() {
    this.systemModal.visible = false;
    this.cd.detectChanges();
  }

  confirmSystemModal() {
    if (this.systemModal.onConfirm) {
      this.systemModal.onConfirm();
    }
    this.closeSystemModal();
  }
}
