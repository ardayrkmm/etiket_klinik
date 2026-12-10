import html2canvas from 'html2canvas';

document.addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('btn-download-jpg');
    const statusEl = document.getElementById('jpg-status');
    const errorEl = document.getElementById('jpg-error');
    const cardEl = document.getElementById('ticket-card');

    if (!button || !cardEl) {
        return;
    }

    button.addEventListener('click', async () => {
        const filename = button.dataset.filename || 'etiket.jpg';

        button.disabled = true;
        if (errorEl) {
            errorEl.classList.add('hidden');
            errorEl.textContent = '';
        }
        if (statusEl) {
            statusEl.classList.remove('hidden');
        }

        try {
            const canvas = await html2canvas(cardEl, {
                scale: 2,
                backgroundColor: '#ffffff',
                useCORS: true,
            });

            const link = document.createElement('a');
            link.download = filename;
            link.href = canvas.toDataURL('image/jpeg', 0.95);
            link.click();
        } catch (err) {
            if (errorEl) {
                errorEl.textContent = 'Gagal membuat gambar JPG. Silakan coba unduh versi PDF atau muat ulang halaman.';
                errorEl.classList.remove('hidden');
            }
        } finally {
            button.disabled = false;
            if (statusEl) {
                statusEl.classList.add('hidden');
            }
        }
    });
});
