'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ClassInfo, ScoreRecord, ScoreContextType } from '../types';
import * as XLSX from 'xlsx';

const ScoreContext = createContext<ScoreContextType | undefined>(undefined);

export const ScoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [classes, setClasses] = useState<ClassInfo[]>([]);

  // 初始化数据
  useEffect(() => {
    // 默认班级数据 - 20个指定班级
    const defaultClasses: ClassInfo[] = [
      { id: '1', name: '一(1)班', grade: '一年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '2', name: '一(2)班', grade: '一年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '3', name: '二(1)班', grade: '二年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '4', name: '二(2)班', grade: '二年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '5', name: '三(1)班', grade: '三年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '6', name: '三(2)班', grade: '三年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '7', name: '三(3)班', grade: '三年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '8', name: '四(1)班', grade: '四年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '9', name: '四(2)班', grade: '四年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '10', name: '四(3)班', grade: '四年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '11', name: '四(4)班', grade: '四年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '12', name: '五(1)班', grade: '五年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '13', name: '五(2)班', grade: '五年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '14', name: '五(3)班', grade: '五年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '15', name: '五(4)班', grade: '五年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '16', name: '六(1)班', grade: '六年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '17', name: '六(2)班', grade: '六年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '18', name: '六(3)班', grade: '六年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '19', name: '六(4)班', grade: '六年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
      { id: '20', name: '六(5)班', grade: '六年级', totalScore: 100, ranking: 1, lastUpdated: new Date().toISOString() },
    ];

    // 检查localStorage中的数据是否正确
    const savedClasses = localStorage.getItem('school-scoring-classes');
    let classesToUse: ClassInfo[];

    if (savedClasses) {
      const parsedClasses = JSON.parse(savedClasses);
      // 验证班级数据是否为20个指定班级
      const hasCorrectClasses = parsedClasses.length === 20 && 
        parsedClasses.every((cls: ClassInfo, index: number) => cls.id === defaultClasses[index].id);

      if (hasCorrectClasses) {
        // 数据正确，使用现有数据
        classesToUse = parsedClasses;
      } else {
        // 数据不正确，使用默认班级数据
        console.log('LocalStorage数据不符合要求，将使用默认班级数据');
        classesToUse = defaultClasses;
      }
    } else {
      // 没有数据，使用默认班级数据
      classesToUse = defaultClasses;
    }

    // 更新全校排名并保存到localStorage
    const rankedClasses = updateRankings(classesToUse);
    setClasses(rankedClasses);
    localStorage.setItem('school-scoring-classes', JSON.stringify(rankedClasses));
  }, []);

  // 保存数据到localStorage
  useEffect(() => {
    if (classes.length > 0) {
      localStorage.setItem('school-scoring-classes', JSON.stringify(classes));
    }
  }, [classes]);

  // 获取班级历史记录
  const getClassHistory = (classId: string): ScoreRecord[] => {
    const savedHistory = localStorage.getItem(`school-scoring-history-${classId}`);
    return savedHistory ? JSON.parse(savedHistory) : [];
  };

  // 保存班级历史记录
  const saveClassHistory = (classId: string, records: ScoreRecord[]) => {
    localStorage.setItem(`school-scoring-history-${classId}`, JSON.stringify(records));
  };

  // 更新班级排名 - 全校排名
  const updateRankings = (updatedClasses: ClassInfo[]): ClassInfo[] => {
    // 全校范围内按分数排序
    const sortedClasses = [...updatedClasses].sort((a, b) => b.totalScore - a.totalScore);
    
    // 更新排名
    sortedClasses.forEach((cls, index) => {
      cls.ranking = index + 1;
    });
    
    return sortedClasses;
  };

  // 重置所有班级积分到100
  const resetAllScores = () => {
    if (window.confirm('确定要重置所有班级的积分到100分吗？此操作不可撤销。')) {
      const resetClasses = classes.map(cls => ({
        ...cls,
        totalScore: 100,
        lastUpdated: new Date().toISOString(),
      }));
      
      // 更新排名
      const rankedClasses = updateRankings(resetClasses);
      setClasses(rankedClasses);
      
      // 清空所有历史记录
      classes.forEach(cls => {
        localStorage.removeItem(`school-scoring-history-${cls.id}`);
      });
    }
  };

  // 添加积分
  const addScore = (classId: string, score: number, reason: string, operator: string) => {
    const updatedClasses = classes.map(cls => {
      if (cls.id === classId) {
        const newTotalScore = cls.totalScore + score;
        return {
          ...cls,
          totalScore: newTotalScore,
          lastUpdated: new Date().toISOString(),
        };
      }
      return cls;
    });

    // 更新排名
    const rankedClasses = updateRankings(updatedClasses);
    setClasses(rankedClasses);

    // 保存历史记录
    const record: ScoreRecord = {
      id: Date.now().toString(),
      classId,
      classname: rankedClasses.find(cls => cls.id === classId)?.name || '',
      score,
      reason,
      operator,
      time: new Date().toISOString(),
      type: 'add',
    };

    const history = getClassHistory(classId);
    saveClassHistory(classId, [...history, record]);
  };

  // 减少积分
  const subtractScore = (classId: string, score: number, reason: string, operator: string) => {
    const updatedClasses = classes.map(cls => {
      if (cls.id === classId) {
        const newTotalScore = Math.max(0, cls.totalScore - score); // 确保分数不会为负
        return {
          ...cls,
          totalScore: newTotalScore,
          lastUpdated: new Date().toISOString(),
        };
      }
      return cls;
    });

    // 更新排名
    const rankedClasses = updateRankings(updatedClasses);
    setClasses(rankedClasses);

    // 保存历史记录
    const record: ScoreRecord = {
      id: Date.now().toString(),
      classId,
      classname: rankedClasses.find(cls => cls.id === classId)?.name || '',
      score,
      reason,
      operator,
      time: new Date().toISOString(),
      type: 'subtract',
    };

    const history = getClassHistory(classId);
    saveClassHistory(classId, [...history, record]);
  };

  // 搜索班级
  const searchClass = (keyword: string): ClassInfo[] => {
    if (!keyword) return classes;
    const lowerKeyword = keyword.toLowerCase();
    return classes.filter(cls => 
      cls.name.toLowerCase().includes(lowerKeyword) || 
      cls.grade.toLowerCase().includes(lowerKeyword)
    );
  };

  // 按分数排序
  const sortByScore = () => {
    const sortedClasses = [...classes].sort((a, b) => b.totalScore - a.totalScore);
    setClasses(sortedClasses);
  };

  // 导出数据
  const exportData = () => {
    // 创建工作簿
    const workbook = XLSX.utils.book_new();
    
    // 准备班级数据（仅导出当前班级信息，不包含历史记录）
    const exportClasses = classes.map(cls => ({
      '班级ID': cls.id,
      '班级名称': cls.name,
      '年级': cls.grade,
      '总分': cls.totalScore,
      '全校排名': cls.ranking,
      '最后更新时间': cls.lastUpdated
    }));
    
    // 创建工作表
    const worksheet = XLSX.utils.json_to_sheet(exportClasses);
    
    // 添加工作表到工作簿
    XLSX.utils.book_append_sheet(workbook, worksheet, '班级积分数据');
    
    // 生成Excel文件
    XLSX.writeFile(workbook, `school-scoring-data-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // 导入数据
  const importData = (data: any) => {
    if (data.classes) {
      const rankedClasses = updateRankings(data.classes);
      setClasses(rankedClasses);
      localStorage.setItem('school-scoring-classes', JSON.stringify(rankedClasses));
    }
    
    if (data.history) {
      Object.keys(data.history).forEach(classId => {
        saveClassHistory(classId, data.history[classId]);
      });
    }
  };

  const contextValue: ScoreContextType = {
    classes,
    addScore,
    subtractScore,
    getClassHistory,
    searchClass,
    sortByScore,
    exportData,
    importData,
    resetAllScores,
  };

  return (
    <ScoreContext.Provider value={contextValue}>
      {children}
    </ScoreContext.Provider>
  );
};

export const useScore = () => {
  const context = useContext(ScoreContext);
  if (context === undefined) {
    throw new Error('useScore must be used within a ScoreProvider');
  }
  return context;
};
