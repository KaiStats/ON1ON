interface ConflictData<T = any> {
  local: T;
  remote: T;
  localTimestamp: number;
  remoteTimestamp: number;
  field: string;
}

type ResolutionStrategy = 'local' | 'remote' | 'merge' | 'latest';

class ConflictResolver {
  resolve<T = any>(
    conflict: ConflictData<T>,
    strategy: ResolutionStrategy = 'latest'
  ): T {
    switch (strategy) {
      case 'local':
        return conflict.local;

      case 'remote':
        return conflict.remote;

      case 'latest':
        return conflict.localTimestamp > conflict.remoteTimestamp
          ? conflict.local
          : conflict.remote;

      case 'merge':
        return this.mergeValues(conflict);

      default:
        return conflict.remote;
    }
  }

  private mergeValues<T>(conflict: ConflictData<T>): T {
    if (typeof conflict.local !== typeof conflict.remote) {
      return conflict.localTimestamp > conflict.remoteTimestamp
        ? conflict.local
        : conflict.remote;
    }

    if (Array.isArray(conflict.local) && Array.isArray(conflict.remote)) {
      return this.mergeArrays(conflict.local, conflict.remote) as T;
    }

    if (this.isObject(conflict.local) && this.isObject(conflict.remote)) {
      return this.mergeObjects(conflict.local, conflict.remote) as T;
    }

    return conflict.localTimestamp > conflict.remoteTimestamp
      ? conflict.local
      : conflict.remote;
  }

  private mergeArrays(local: any[], remote: any[]): any[] {
    const merged = [...local];

    remote.forEach(item => {
      if (!merged.some(localItem => this.areEqual(localItem, item))) {
        merged.push(item);
      }
    });

    return merged;
  }

  private mergeObjects(local: any, remote: any): any {
    const merged = { ...local };

    Object.keys(remote).forEach(key => {
      if (!(key in merged)) {
        merged[key] = remote[key];
      } else if (this.isObject(merged[key]) && this.isObject(remote[key])) {
        merged[key] = this.mergeObjects(merged[key], remote[key]);
      } else if (Array.isArray(merged[key]) && Array.isArray(remote[key])) {
        merged[key] = this.mergeArrays(merged[key], remote[key]);
      }
    });

    return merged;
  }

  private isObject(value: any): boolean {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  private areEqual(a: any, b: any): boolean {
    if (a === b) return true;

    if (typeof a !== typeof b) return false;

    if (this.isObject(a) && this.isObject(b)) {
      const keysA = Object.keys(a);
      const keysB = Object.keys(b);

      if (keysA.length !== keysB.length) return false;

      return keysA.every(key => this.areEqual(a[key], b[key]));
    }

    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) return false;
      return a.every((item, index) => this.areEqual(item, b[index]));
    }

    return false;
  }

  detectConflicts<T extends Record<string, any>>(
    local: T,
    remote: T,
    localTimestamp: number,
    remoteTimestamp: number
  ): ConflictData[] {
    const conflicts: ConflictData[] = [];
    const allKeys = new Set([...Object.keys(local), ...Object.keys(remote)]);

    allKeys.forEach(key => {
      const localValue = local[key];
      const remoteValue = remote[key];

      if (!this.areEqual(localValue, remoteValue)) {
        conflicts.push({
          local: localValue,
          remote: remoteValue,
          localTimestamp,
          remoteTimestamp,
          field: key
        });
      }
    });

    return conflicts;
  }

  resolveAll<T extends Record<string, any>>(
    local: T,
    remote: T,
    localTimestamp: number,
    remoteTimestamp: number,
    strategy: ResolutionStrategy = 'latest'
  ): T {
    const conflicts = this.detectConflicts(local, remote, localTimestamp, remoteTimestamp);

    if (conflicts.length === 0) {
      return remote;
    }

    const resolved = { ...local };

    conflicts.forEach(conflict => {
      resolved[conflict.field] = this.resolve(conflict, strategy);
    });

    return resolved;
  }

  getFieldStrategy(field: string): ResolutionStrategy {
    const mergeFields = ['tags', 'categories', 'permissions'];
    const localFields = ['draft', 'unsavedChanges'];

    if (mergeFields.includes(field)) {
      return 'merge';
    }

    if (localFields.includes(field)) {
      return 'local';
    }

    return 'latest';
  }
}

export const conflictResolver = new ConflictResolver();
