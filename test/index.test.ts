import { sort } from 'fast-sort'
import { expectType } from 'tsd'
import { expect, test } from 'vitest'
import { createFinderSortKeyComparator, finderSort, getFinderSortKey } from '../src'

// https://support.apple.com/kb/TA22935?locale=en_US
test('sorting in Finder order, returns new sorted array', (t) => {
  const data = Object.freeze(['aaa', '111', 'zzz', '_zzz', '11 10', '1110', 'a0'])
  const sorted = ['_zzz', '11 10', '111', '1110', 'a0', 'aaa', 'zzz']
  expect(finderSort(data)).toEqual(sorted)
})

test('sorting numbers', (t) => {
  const data: string[] = []
  for (let i = 0; i <= 1000; i++) {
    data.push(`x${i}.txt`)
  }
  expect(finderSort(data)).toEqual(data)
})

test('sorting multi-part paths', (t) => {
  const data = ['/a', '/a/b/c/1', '/a/B/c/3', '/A/b/c/2', '/A/B/c/4', '/x/y/z', '/x/y_/z', '/x/y0/z', 'a']
  expect(finderSort(data)).toEqual(data)
})

test('sorting objects with name key', (t) => {
  const data = [
    { name: 'cat1.jpg', color: 'white' },
    { name: 'cat11.jpg', color: 'brown' },
    { name: 'cat9.jpg', color: 'pink' },
  ]
  const expected = [
    { name: 'cat1.jpg', color: 'white' },
    { name: 'cat9.jpg', color: 'pink' },
    { name: 'cat11.jpg', color: 'brown' },
  ]
  expect(finderSort(data, { mapKey: (x) => x.name })).toEqual(expected)
})

test('extension is compared separately from basename', (t) => {
  const data = Object.freeze(['foo.png', 'foo_bar.png', 'foo.jpg', 'foo_bar.jpg'])
  const sorted = ['foo.jpg', 'foo.png', 'foo_bar.jpg', 'foo_bar.png']
  expect(finderSort(data)).toEqual(sorted)
})

test('without folderFirst', (t) => {
  const data = Object.freeze([
    '啊.txt', // a
    '包青天/1.mp4', // b
  ])
  expect(finderSort(data, { locale: 'zh-CN', folderFirst: false })).toEqual(data)
})

test('folderFirst', (t) => {
  const data = Object.freeze([
    '啊.txt', // a
    '包青天/1.mp4', // b
  ])
  const sorted = [
    '包青天/1.mp4', // b
    '啊.txt', // a
  ]
  expect(finderSort(data, { locale: 'zh-CN', folderFirst: true })).toEqual(sorted)
})

test('type usage', (t) => {
  {
    const sorted = finderSort(['file1.txt', 'file2.txt'])
    expectType<string[]>(sorted)
  }

  {
    const sorted = finderSort(['file1.txt', 'file2.txt'], {
      mapKey: (filename) => filename.toUpperCase(),
    })
    expectType<string[]>(sorted)
  }

  {
    const sorted = finderSort(
      [
        { file: 'file1.txt', index: 0 },
        { file: 'file2.txt', index: 1 },
      ],
      { mapKey: (item) => item.file },
    )
    expectType<{ file: string; index: number }[]>(sorted)
  }
})

test('works with fast-sort or _.orderBy', (t) => {
  const data = Object.freeze([
    { file: '啊.txt', val: 1 },
    { file: '啊.txt', val: 2 },
    { file: '包青天/1.mp4', val: 1 },
    { file: '包青天/1.mp4', val: 2 },
  ])

  {
    const sorted = sort(data).by([
      {
        asc: (item) => getFinderSortKey(item.file, true),
        comparer: createFinderSortKeyComparator('zh-CN'),
      },
      { asc: 'val' },
    ])
    const expected = [
      { file: '包青天/1.mp4', val: 1 },
      { file: '包青天/1.mp4', val: 2 },
      { file: '啊.txt', val: 1 },
      { file: '啊.txt', val: 2 },
    ]
    expect(sorted).toEqual(expected)
  }

  {
    const sorted = sort(data).by([
      {
        asc: (item) => getFinderSortKey(item.file),
        comparer: createFinderSortKeyComparator('zh-CN'),
      },
      { desc: 'val' },
    ])
    const expected = [
      { file: '啊.txt', val: 2 },
      { file: '啊.txt', val: 1 },
      { file: '包青天/1.mp4', val: 2 },
      { file: '包青天/1.mp4', val: 1 },
    ]
    expect(sorted).toEqual(expected)
  }
})
