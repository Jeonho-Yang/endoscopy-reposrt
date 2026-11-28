import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

export interface PdfExportOptions {
  fileName?: string;
  patientName?: string;
  examDate?: string;
  procedureType?: string;
}

/**
 * Robust High-Fidelity PDF Exporter for Medical Endoscopy Reports.
 * Generates standardized A4 multi-page PDF documents.
 * Completely immune to modern CSS (oklch, color-mix) and shadow rendering defects.
 */
export async function exportReportToPdf(
  element: HTMLElement,
  options?: PdfExportOptions
): Promise<boolean> {
  let temporaryOffscreenHost: HTMLElement | null = null;

  try {
    if (!element) {
      throw new Error('내시경 결과지 요소를 찾을 수 없습니다.');
    }

    // Determine target element to capture
    let targetElement = element;

    // If the element is hidden (display: none or zero dimensions), create an offscreen visible clone
    const isElementHidden = 
      element.offsetWidth === 0 || 
      element.offsetHeight === 0 || 
      window.getComputedStyle(element).display === 'none';

    if (isElementHidden) {
      const clone = element.cloneNode(true) as HTMLElement;
      clone.style.display = 'block';
      clone.style.visibility = 'visible';
      clone.style.opacity = '1';
      clone.style.position = 'fixed';
      clone.style.left = '-9999px';
      clone.style.top = '0';
      clone.style.width = '840px';
      clone.style.backgroundColor = '#ffffff';
      clone.style.zIndex = '-99999';
      clone.style.boxShadow = 'none';
      
      document.body.appendChild(clone);
      temporaryOffscreenHost = clone;
      targetElement = clone;
    }

    // Capture using html2canvas with defensive configuration
    const canvas = await html2canvas(targetElement, {
      scale: 2.0, // High-resolution 300 DPI equivalent
      useCORS: true,
      allowTaint: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 1024,
      onclone: (clonedDoc, clonedEl) => {
        // 1. Remove non-printable elements (action toolbars, buttons, badges)
        const noPrintItems = clonedDoc.querySelectorAll('.no-print, [data-no-print="true"]');
        noPrintItems.forEach(item => {
          (item as HTMLElement).style.display = 'none';
        });

        // 2. Ensure cloned element is clean A4 container with pure white paper background
        const report = (clonedEl as HTMLElement);
        if (report) {
          report.style.display = 'block';
          report.style.visibility = 'visible';
          report.style.opacity = '1';
          report.style.boxShadow = 'none';
          report.style.borderRadius = '0';
          report.style.border = 'none';
          report.style.width = '100%';
          report.style.maxWidth = '840px';
          report.style.margin = '0 auto';
          report.style.padding = '32px 36px';
          report.style.backgroundColor = '#ffffff';
          report.style.color = '#0f172a';
        }

        // 3. Neutralize all modern CSS (oklch, color-mix, lab) in existing stylesheets
        try {
          const styleTags = clonedDoc.querySelectorAll('style');
          styleTags.forEach(tag => {
            if (tag.textContent) {
              tag.textContent = tag.textContent
                .replace(/oklch\([^)]+\)/g, '#475569')
                .replace(/color-mix\([^)]+\)/g, '#475569')
                .replace(/lab\([^)]+\)/g, '#475569');
            }
          });
        } catch {
          // Ignore style parse errors
        }

        // 4. Strip all shadows and assign clean explicit HEX colors to every single element
        const allNodes = clonedDoc.querySelectorAll('*');
        allNodes.forEach(node => {
          const el = node as HTMLElement;
          
          // CRITICAL: Strip any box-shadow or text-shadow completely
          el.style.boxShadow = 'none';
          el.style.textShadow = 'none';
          el.style.filter = 'none';

          const classStr = el.className && typeof el.className === 'string' ? el.className : '';

          // Light section boxes (Indication, Clinical Summary, Findings, Diagnosis, Recommendations)
          if (classStr.includes('bg-slate-50')) {
            el.style.backgroundColor = '#f8fafc';
          } else if (classStr.includes('bg-white')) {
            el.style.backgroundColor = '#ffffff';
          } else if (classStr.includes('bg-purple-50')) {
            el.style.backgroundColor = '#faf5ff';
          } else if (classStr.includes('bg-indigo-50')) {
            el.style.backgroundColor = '#eef2ff';
          } else if (classStr.includes('bg-emerald-50')) {
            el.style.backgroundColor = '#ecfdf5';
          } else if (classStr.includes('bg-amber-50')) {
            el.style.backgroundColor = '#fffbeb';
          } else if (classStr.includes('bg-rose-50')) {
            el.style.backgroundColor = '#fff1f2';
          } else if (classStr.includes('bg-teal-50')) {
            el.style.backgroundColor = '#f0fdfa';
          }

          // Subtle borders
          if (classStr.includes('border-slate-50')) {
            el.style.borderColor = '#f8fafc';
          } else if (classStr.includes('border-slate-100')) {
            el.style.borderColor = '#f1f5f9';
          } else if (classStr.includes('border-slate-200')) {
            el.style.borderColor = '#e2e8f0';
          } else if (classStr.includes('border-slate-900')) {
            el.style.borderColor = '#0f172a';
          } else if (classStr.includes('border-purple-200')) {
            el.style.borderColor = '#e9d5ff';
          } else if (classStr.includes('border-emerald-200')) {
            el.style.borderColor = '#a7f3d0';
          } else if (classStr.includes('border-rose-200')) {
            el.style.borderColor = '#fecdd3';
          } else if (classStr.includes('border-amber-200')) {
            el.style.borderColor = '#fde68a';
          } else if (classStr.includes('border-indigo-200')) {
            el.style.borderColor = '#c7d2fe';
          } else if (classStr.includes('border-teal-200')) {
            el.style.borderColor = '#99f6e4';
          }

          // Text colors
          if (classStr.includes('text-slate-900')) {
            el.style.color = '#0f172a';
          } else if (classStr.includes('text-slate-800')) {
            el.style.color = '#1e293b';
          } else if (classStr.includes('text-slate-700')) {
            el.style.color = '#334155';
          } else if (classStr.includes('text-slate-600')) {
            el.style.color = '#475569';
          } else if (classStr.includes('text-slate-500')) {
            el.style.color = '#64748b';
          } else if (classStr.includes('text-slate-400')) {
            el.style.color = '#94a3b8';
          } else if (classStr.includes('text-indigo-600')) {
            el.style.color = '#4f46e5';
          } else if (classStr.includes('text-purple-700')) {
            el.style.color = '#7e22ce';
          } else if (classStr.includes('text-emerald-700')) {
            el.style.color = '#047857';
          } else if (classStr.includes('text-rose-700')) {
            el.style.color = '#be123c';
          } else if (classStr.includes('text-amber-700')) {
            el.style.color = '#b45309';
          } else if (classStr.includes('text-teal-700')) {
            el.style.color = '#0f766e';
          }
        });

        // 5. Convert any remaining computed oklch/lab colors via 2D Canvas context
        try {
          const canvasHelper = clonedDoc.createElement('canvas');
          const helperCtx = canvasHelper.getContext('2d');
          if (helperCtx) {
            const win = clonedDoc.defaultView || window;
            allNodes.forEach(node => {
              const el = node as HTMLElement;
              try {
                const computed = win.getComputedStyle(el);
                const props = ['color', 'backgroundColor', 'borderColor'] as const;
                props.forEach(prop => {
                  const val = computed[prop];
                  if (val && typeof val === 'string' && (val.includes('oklch') || val.includes('color-mix') || val.includes('lab'))) {
                    try {
                      helperCtx.fillStyle = '#0f172a';
                      helperCtx.fillStyle = val;
                      el.style[prop] = helperCtx.fillStyle;
                    } catch {
                      el.style[prop] = prop === 'backgroundColor' ? '#ffffff' : '#0f172a';
                    }
                  }
                });
              } catch {
                // Ignore computed style read error
              }
            });
          }
        } catch {
          // Ignore canvas helper error
        }

        // 6. Inject an overriding high-priority stylesheet into clonedDoc
        try {
          const overrideStyle = clonedDoc.createElement('style');
          overrideStyle.textContent = `
            * {
              color-scheme: light !important;
              box-shadow: none !important;
              -webkit-box-shadow: none !important;
              text-shadow: none !important;
              filter: none !important;
            }
            #report-print-area {
              background-color: #ffffff !important;
              color: #0f172a !important;
              box-shadow: none !important;
            }
            .bg-slate-50, [class*="bg-slate-50"] {
              background-color: #f8fafc !important;
            }
            .bg-white, [class*="bg-white"] {
              background-color: #ffffff !important;
            }
            .bg-purple-50, [class*="bg-purple-50"] {
              background-color: #faf5ff !important;
            }
            .bg-indigo-50, [class*="bg-indigo-50"] {
              background-color: #eef2ff !important;
            }
            .bg-emerald-50, [class*="bg-emerald-50"] {
              background-color: #ecfdf5 !important;
            }
            .bg-amber-50, [class*="bg-amber-50"] {
              background-color: #fffbeb !important;
            }
            .bg-rose-50, [class*="bg-rose-50"] {
              background-color: #fff1f2 !important;
            }
            .border-slate-50 {
              border-color: #f8fafc !important;
            }
            .border-slate-100 {
              border-color: #f1f5f9 !important;
            }
            .border-slate-200 {
              border-color: #e2e8f0 !important;
            }
            .border-slate-900 {
              border-color: #0f172a !important;
            }
            table, th, td, tr {
              box-shadow: none !important;
            }
            .avoid-break {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
            }
          `;
          clonedDoc.head.appendChild(overrideStyle);
        } catch {
          // Ignore style injection errors
        }
      }
    });

    if (!canvas || canvas.width === 0 || canvas.height === 0) {
      throw new Error('결과지 캔버스 이미지 생성에 실패했습니다.');
    }

    // Standard A4 dimensions in mm
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = 210;
    const pageHeight = 297;
    const marginHorizontal = 10;
    const marginVertical = 12;

    const printableWidth = pageWidth - (marginHorizontal * 2); // 190mm
    const printableHeight = pageHeight - (marginVertical * 2); // 273mm

    const imgWidth = printableWidth;
    const imgHeight = (canvas.height * printableWidth) / canvas.width;
    const imgData = canvas.toDataURL('image/jpeg', 0.95);

    let heightLeft = imgHeight;
    let pageCount = 0;

    // First page
    pdf.addImage(imgData, 'JPEG', marginHorizontal, marginVertical, imgWidth, imgHeight, '', 'FAST');
    heightLeft -= printableHeight;
    pageCount++;

    // Overflow pages if report has extensive findings/images
    while (heightLeft > 5) {
      pdf.addPage();
      pageCount++;
      const position = marginVertical - (printableHeight * (pageCount - 1));
      pdf.addImage(imgData, 'JPEG', marginHorizontal, position, imgWidth, imgHeight, '', 'FAST');
      heightLeft -= printableHeight;
    }

    // Build filename
    const safePatientName = (options?.patientName || '환자').replace(/[/\\?%*:|"<>]/g, '_').trim();
    const safeDate = (options?.examDate || new Date().toISOString().slice(0, 10)).replace(/[/\\?%*:|"<>]/g, '-');
    const safeType = options?.procedureType || 'Endoscopy';
    const finalFileName = options?.fileName || `내시경결과지_${safePatientName}_${safeType}_${safeDate}.pdf`;

    pdf.save(finalFileName);
    return true;
  } catch (error: any) {
    console.error('PDF generation error:', error);
    throw error;
  } finally {
    // Cleanup temporary offscreen host if created
    if (temporaryOffscreenHost && temporaryOffscreenHost.parentNode) {
      temporaryOffscreenHost.parentNode.removeChild(temporaryOffscreenHost);
    }
  }
}

/**
 * Triggers browser print with safe fallback
 */
export function executePrint(): boolean {
  try {
    window.print();
    return true;
  } catch (e) {
    console.warn('Direct print failed:', e);
    return false;
  }
}
