import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  exportUserDataJSON,
  importUserDataJSON,
} from '../../db/dataManagement';
import { DataManagementModal } from './DataManagementModal';

vi.mock('../../db/dataManagement', () => ({
  exportUserDataJSON: vi.fn(),
  importUserDataJSON: vi.fn(),
}));

function renderDataManagementModal() {
  return render(
    <MemoryRouter>
      <DataManagementModal />
    </MemoryRouter>,
  );
}

describe('DataManagementModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(exportUserDataJSON).mockResolvedValue(
      JSON.stringify({
        formatVersion: 1,
        exportedAt: new Date().toISOString(),
        data: {},
      }),
    );

    vi.mocked(importUserDataJSON).mockResolvedValue(undefined);

    vi.stubGlobal(
      'confirm',
      vi.fn(() => true),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('opens the settings modal', async () => {
    renderDataManagementModal();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    expect(
      await screen.findByRole('heading', { name: 'Data Management' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Browser storage' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Export Data Backup' }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', { name: 'Import Data Backup' }),
    ).toBeInTheDocument();
  });

  it('exports a JSON backup when requested', async () => {
    const createObjectURL = vi.fn(() => 'blob:test');
    const revokeObjectURL = vi.fn();

    vi.spyOn(URL, 'createObjectURL').mockImplementation(createObjectURL);
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(revokeObjectURL);

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    renderDataManagementModal();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    fireEvent.click(
      await screen.findByRole('button', { name: 'Export Data Backup' }),
    );

    await waitFor(() => {
      expect(exportUserDataJSON).toHaveBeenCalledTimes(1);
    });

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test');

    expect(
      await screen.findByText('Your backup has been exported successfully.'),
    ).toBeInTheDocument();
  });

  it('imports a selected JSON backup after confirmation', async () => {
    const backup = JSON.stringify({
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      data: {},
    });

    const file = new File([backup], 'typeseekho-backup.json', {
      type: 'application/json',
    });

    renderDataManagementModal();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    await screen.findByRole('heading', { name: 'Data Management' });

    fireEvent.change(screen.getByLabelText('Choose TypeSeekho backup file'), {
      target: { files: [file] },
    });

    await waitFor(() => {
      expect(importUserDataJSON).toHaveBeenCalledWith(backup);
    });

    expect(window.confirm).toHaveBeenCalled();

    expect(
      await screen.findByText(
        'Backup imported successfully. Your data has been restored.',
      ),
    ).toBeInTheDocument();
  });

  it('does not import when confirmation is cancelled', async () => {
    vi.mocked(window.confirm).mockReturnValue(false);

    const file = new File(['{}'], 'backup.json', {
      type: 'application/json',
    });

    renderDataManagementModal();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    await screen.findByRole('heading', { name: 'Data Management' });

    fireEvent.change(screen.getByLabelText('Choose TypeSeekho backup file'), {
      target: { files: [file] },
    });

    expect(
      await screen.findByText(
        'Import cancelled. Your existing data was not changed.',
      ),
    ).toBeInTheDocument();

    expect(importUserDataJSON).not.toHaveBeenCalled();
  });

  it('rejects files that are not JSON', async () => {
    const file = new File(['not a backup'], 'backup.txt', {
      type: 'text/plain',
    });

    renderDataManagementModal();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));

    await screen.findByRole('heading', { name: 'Data Management' });

    fireEvent.change(screen.getByLabelText('Choose TypeSeekho backup file'), {
      target: { files: [file] },
    });

    expect(
      await screen.findByText('Please select a valid JSON backup file.'),
    ).toBeInTheDocument();

    expect(importUserDataJSON).not.toHaveBeenCalled();
  });
});
