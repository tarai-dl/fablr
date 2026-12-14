> **历史资料** 本页描述 Fablr 旧版源码中的项目写入队列。当前项目和文档请查看 [soli-lume（剧枢）](https://github.com/Agions/soli-lume)。

# 项目写入队列与内存缓存 (AtomicProjectFileDriver)

## 1. 写入队列的职责

`AtomicProjectFileDriver` 位于 `src/core/services/project/atomic-file-driver.ts`。它按项目 ID 在当前应用进程中串行调用写入函数，并保留一个带有效期的内存缓存。队列本身不负责跨进程锁定，也不决定文件格式或操作系统层面的写入原子性。

---

## 2. 队列与缓存

同一项目的新写入会等待前一个写入任务结束，再执行调用方提供的 `writerFn`。缓存默认有效期为 5 秒，仅供短期读取使用。

```mermaid
graph TD
    subgraph 并发写入请求源
        REQ1[请求 1: 自动保存 (t=0ms)]
        REQ2[请求 2: AI 流式追加 (t=5ms)]
        REQ3[请求 3: 时间轴拖拽 (t=8ms)]
    end

    subgraph AtomicProjectFileDriver
        QUEUE[按项目 ID 串行执行写入任务]
        CACHE[保存短期内存快照]
    end

    REQ1 & REQ2 & REQ3 --> QUEUE
    QUEUE --> CACHE
    QUEUE --> WRITER[调用 writerFn 执行实际持久化]
```

---

## 3. 实现要点

### 3.1 按项目顺序执行
实现会读取该项目上一个 Promise，在其完成后更新内存快照并调用 `writerFn`。队列只存在于应用进程内。

```typescript
const previousPromise = this.writeQueue.get(projectId) || Promise.resolve(true);
await previousPromise.catch(() => {});

this.memoryCache.set(projectId, {
  data,
  updatedAt: Date.now(),
});

await writerFn(data);
```

上面摘录省略了错误处理、Promise 注册和队列清理。完整逻辑请查看该文件中的 `writeAtomic` 方法。

### 3.2 实际持久化由调用方完成
项目文件服务会将数据序列化后写入应用数据目录，并同步部分项目元数据到 SQLite。此处的驱动不会自行创建临时文件、调用 `fsync` 或执行文件替换。应用内排队也不能保证断电、磁盘故障或进程外并发写入时的数据完整性。
