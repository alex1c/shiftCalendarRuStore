/**
 * Public backup adapters — file I/O and restore orchestration.
 */

export {
	cleanupOwnedBackupUri,
	exportAndShareBackup,
	pickAndParseBackup,
	resetBackupWipeHooksForTests,
	setBackupPauseBeforeShareForTests,
	setBackupPauseBeforeWriteFinalizeForTests,
	shareBackupFile,
	writeBackupFile,
	type ExportedBackupFile,
} from './BackupFileService'
export {
	applyBackupRestore,
	resetRestoreWipeHooksForTests,
	setRestorePauseBeforePersistForTests,
	type ApplyBackupRestoreResult,
} from './restore'
