export async function printReport(html: string) {
  const report = window.open('', '_blank');
  if (!report) throw new Error('Allow pop-ups to open the printable report.');
  report.opener = null;
  report.document.open();
  report.document.write(html);
  report.document.close();
  report.focus();
  report.print();
}

export async function shareSummary(_title: string, message: string) {
  await navigator.clipboard.writeText(message);
  return 'Summary copied';
}
