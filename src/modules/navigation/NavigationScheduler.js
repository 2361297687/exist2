// One turn per target, then yield to the next. Carry unfinished searches
// across frames; multiple simulation substeps share a single frame budget.
export class NavigationScheduler {
  jobs = new Set()
  used = 0
  constructor(budget) {
    this.budget = budget
  }
  beginFrame() {
    this.used = 0
    this.run()
  }
  run() {
    while (this.jobs.size && this.used < this.budget) {
      const field = this.jobs.values().next().value
      this.jobs.delete(field)
      field.step()
      this.used++
      if (field.pending) this.jobs.add(field)
    }
  }
  finish(field) {
    this.jobs.delete(field)
    while (field.pending) field.step()
  }
}
