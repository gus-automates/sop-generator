import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  ShadingType,
} from 'docx';

const NAVY = '1F3864';
const LIGHT_BLUE = 'D5E8F0';
const BLACK = '000000';
const WHITE = 'FFFFFF';

// Total usable width inside 1-inch margins on US Letter: 12240 - 2*1440 = 9360 DXA
// Using 9360 as the inner table width
const TABLE_WIDTH = 9360;

function sectionHeading(text) {
  return new Paragraph({
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 28, // 14pt
        color: NAVY,
        font: 'Calibri',
      }),
    ],
  });
}

function bodyParagraph(text) {
  return new Paragraph({
    spacing: { before: 0, after: 120 },
    children: [
      new TextRun({
        text,
        size: 22, // 11pt
        color: BLACK,
        font: 'Calibri',
      }),
    ],
  });
}

function shadedCell(text, width, isHeader = false) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    shading: {
      type: ShadingType.CLEAR,
      color: 'auto',
      fill: LIGHT_BLUE,
    },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold: isHeader,
            size: 22,
            color: BLACK,
            font: 'Calibri',
          }),
        ],
      }),
    ],
  });
}

function plainCell(text, width) {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            size: 22,
            color: BLACK,
            font: 'Calibri',
          }),
        ],
      }),
    ],
  });
}

function metadataTable(sop) {
  const labelWidth = 2520;
  const valueWidth = TABLE_WIDTH - labelWidth;

  const rows = [
    ['Document Number', sop.document_number || ''],
    ['Version', sop.version || '1.0'],
    ['Effective Date', sop.effective_date || ''],
    ['Department', sop.department || ''],
  ];

  return new Table({
    width: { size: TABLE_WIDTH, type: WidthType.DXA },
    columnWidths: [labelWidth, valueWidth],
    rows: rows.map(([label, value]) =>
      new TableRow({
        children: [
          shadedCell(label, labelWidth, true),
          shadedCell(value, valueWidth, false),
        ],
      })
    ),
  });
}

function rolesTable(roles) {
  const roleColWidth = 2520;
  const respColWidth = TABLE_WIDTH - roleColWidth;

  const headerRow = new TableRow({
    children: [
      shadedCell('Role', roleColWidth, true),
      shadedCell('Responsibility', respColWidth, true),
    ],
  });

  const dataRows = roles.map((r) =>
    new TableRow({
      children: [
        plainCell(r.role || '', roleColWidth),
        plainCell(r.responsibility || '', respColWidth),
      ],
    })
  );

  return new Table({
    width: { size: TABLE_WIDTH, type: WidthType.DXA },
    columnWidths: [roleColWidth, respColWidth],
    rows: [headerRow, ...dataRows],
  });
}

function revisionTable(history) {
  const versionWidth = 1440;
  const dateWidth = 2160;
  const authorWidth = 2160;
  const summaryWidth = TABLE_WIDTH - versionWidth - dateWidth - authorWidth;

  const headerRow = new TableRow({
    children: [
      shadedCell('Version', versionWidth, true),
      shadedCell('Date', dateWidth, true),
      shadedCell('Author', authorWidth, true),
      shadedCell('Summary', summaryWidth, true),
    ],
  });

  const dataRows = history.map((h) =>
    new TableRow({
      children: [
        plainCell(h.version || '', versionWidth),
        plainCell(h.date || '', dateWidth),
        plainCell(h.author || '', authorWidth),
        plainCell(h.summary || '', summaryWidth),
      ],
    })
  );

  return new Table({
    width: { size: TABLE_WIDTH, type: WidthType.DXA },
    columnWidths: [versionWidth, dateWidth, authorWidth, summaryWidth],
    rows: [headerRow, ...dataRows],
  });
}

function horizontalRule() {
  return new Paragraph({
    spacing: { before: 120, after: 120 },
    border: {
      bottom: {
        color: NAVY,
        space: 1,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [],
  });
}

function buildStepParagraphs(step) {
  const paragraphs = [];

  // Step number and title on one bold paragraph
  paragraphs.push(
    new Paragraph({
      spacing: { before: 160, after: 60 },
      children: [
        new TextRun({
          text: `Step ${step.step_number}: ${step.title || ''}`,
          bold: true,
          size: 22,
          color: NAVY,
          font: 'Calibri',
        }),
      ],
    })
  );

  // Description paragraph with slight indent
  paragraphs.push(
    new Paragraph({
      indent: { left: 360 },
      spacing: { before: 0, after: 80 },
      children: [
        new TextRun({
          text: step.description || '',
          size: 22,
          color: BLACK,
          font: 'Calibri',
        }),
      ],
    })
  );

  // Optional note in italics
  if (step.notes && step.notes !== null && step.notes.trim() !== '') {
    paragraphs.push(
      new Paragraph({
        indent: { left: 360 },
        spacing: { before: 0, after: 80 },
        children: [
          new TextRun({
            text: `Note: ${step.notes}`,
            italics: true,
            size: 20, // slightly smaller for notes
            color: '555555',
            font: 'Calibri',
          }),
        ],
      })
    );
  }

  return paragraphs;
}

function buildBulletParagraphs(notes) {
  // Use a simple bullet using a bullet character as a TextRun prefix to avoid
  // complex numbering config issues across docx library versions
  return notes.map((note) =>
    new Paragraph({
      indent: { left: 360, hanging: 360 },
      spacing: { before: 60, after: 60 },
      children: [
        new TextRun({
          text: '•  ' + note,
          size: 22,
          color: BLACK,
          font: 'Calibri',
        }),
      ],
    })
  );
}

export async function buildDocx(sopData) {
  const children = [];

  // 1. Title
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 200 },
      children: [
        new TextRun({
          text: sopData.title || 'Standard Operating Procedure',
          bold: true,
          size: 56, // 28pt
          color: NAVY,
          font: 'Calibri',
        }),
      ],
    })
  );

  // 2. Metadata table
  children.push(metadataTable(sopData));

  // 3. Horizontal rule
  children.push(horizontalRule());

  // 4. PURPOSE
  children.push(sectionHeading('PURPOSE'));
  children.push(bodyParagraph(sopData.purpose || ''));

  // 5. SCOPE
  children.push(sectionHeading('SCOPE'));
  children.push(bodyParagraph(sopData.scope || ''));

  // 6. ROLES AND RESPONSIBILITIES
  children.push(sectionHeading('ROLES AND RESPONSIBILITIES'));
  if (sopData.roles && sopData.roles.length > 0) {
    children.push(rolesTable(sopData.roles));
  }

  // 7. PROCEDURE
  children.push(sectionHeading('PROCEDURE'));
  if (sopData.steps && sopData.steps.length > 0) {
    for (const step of sopData.steps) {
      children.push(...buildStepParagraphs(step));
    }
  }

  // 8. GENERAL NOTES
  children.push(sectionHeading('GENERAL NOTES'));
  if (sopData.general_notes && sopData.general_notes.length > 0) {
    children.push(...buildBulletParagraphs(sopData.general_notes));
  }

  // 9. REVISION HISTORY
  children.push(sectionHeading('REVISION HISTORY'));
  if (sopData.revision_history && sopData.revision_history.length > 0) {
    children.push(revisionTable(sopData.revision_history));
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 22,
            color: BLACK,
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 12240,
              height: 15840,
            },
            margin: {
              top: 1440,
              bottom: 1440,
              left: 1440,
              right: 1440,
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return buffer;
}
