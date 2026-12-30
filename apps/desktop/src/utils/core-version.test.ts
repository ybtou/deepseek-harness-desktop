import semver from 'semver'
import { describe, expect, it } from 'vitest'
import { readManifest } from '../../../../scripts/bundle-metadata.mjs'
import { compareVersions, isCoreUnsupported } from './core-version'

describe('核心版本兼容范围', () => {
  const minimum = new semver.SemVer(readManifest().engines.dsh.minimum)
  const series = `${minimum.major}.${minimum.minor}`
  const stable = `${series}.${minimum.patch}`
  const next = `${series}.${minimum.patch + 1}`
  it.each([
    minimum.version,
    `${stable}-rc.1`,
    stable,
    `${stable}+build.1`,
    `src-${minimum}`,
    `dsh-${minimum}-41234040595`,
    `dsh-src-${stable}-41234040595`,
    `v${stable}`,
    `${next}-alpha.1`,
    `dsh-${next}-rc.1-41234040595`,
    next,
    // 0.4 / 0.5 系列受支持（issue #1838；上游 v0.40.0 起基线为 0.4.0-rc.1）。
    '0.4.0-rc.1',
    '0.4.0',
    'dsh-0.4.0-rc.1-123',
    '0.4.1',
    '0.4.1-alpha.1',
    'dsh-0.4.1-alpha.1-123',
    '0.5.0-rc.1',
    '0.5.0',
    'dsh-0.5.0-1',
    '0.5.1',
  ])('接受清单基线与支持系列内的版本：%s', (version) => {
    expect(isCoreUnsupported(version)).toBe(false)
  })

  it.each([
    '0.2.3',
    '0.3.0-rc.5',
    '0.3.0',
    `${stable}-0`,
    '0.6.0',
    `${minimum.major + 1}.${minimum.minor}.0`,
    '',
    'invalid',
    '0.2',
  ])('拒绝支持范围之外或无法识别的版本：%s', (version) => {
    expect(isCoreUnsupported(version)).toBe(true)
  })

  it('预打包 tag 排序忽略发布编号但保留预发布版本顺序', () => {
    expect(compareVersions('dsh-0.2.2-rc.2-1', 'dsh-src-0.2.2-rc.1-999')).toBeGreaterThan(0)
    expect(compareVersions('dsh-0.2.2-1', '0.2.2')).toBe(0)
  })
})
