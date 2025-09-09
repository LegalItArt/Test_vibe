#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import struct
import os
import datetime
import io

class HWPDocument:
    """정확한 HWP 파일 구조를 구현한 클래스"""
    
    def __init__(self):
        self.streams = {}
        self.content = ""
        
    def create_ole_header(self):
        """OLE 복합 문서 헤더 생성"""
        header = bytearray(512)
        
        # OLE 시그니처
        header[0:8] = b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'
        
        # Minor Version
        header[24:26] = struct.pack('<H', 0x003E)
        
        # Major Version
        header[26:28] = struct.pack('<H', 0x003E)
        
        # Byte Order
        header[28:30] = struct.pack('<H', 0xFFFE)
        
        # Sector Size (512 bytes = 2^9)
        header[30:32] = struct.pack('<H', 0x0009)
        
        # Mini Sector Size (64 bytes = 2^6)
        header[32:34] = struct.pack('<H', 0x0006)
        
        # Number of Directory Sectors
        header[44:48] = struct.pack('<L', 0x00000001)
        
        # Number of FAT Sectors
        header[48:52] = struct.pack('<L', 0x00000001)
        
        # Directory First Sector
        header[52:56] = struct.pack('<L', 0x00000002)
        
        # Mini FAT First Sector
        header[60:64] = struct.pack('<L', 0xFFFFFFFE)
        
        # Number of Mini FAT Sectors
        header[64:68] = struct.pack('<L', 0x00000000)
        
        # First Difat Sector
        header[68:72] = struct.pack('<L', 0xFFFFFFFE)
        
        # Number of Difat Sectors
        header[72:76] = struct.pack('<L', 0x00000000)
        
        # First 109 Difat entries
        header[76:80] = struct.pack('<L', 0x00000000)  # FAT sector 0
        for i in range(1, 109):
            header[76 + i*4:76 + i*4 + 4] = struct.pack('<L', 0xFFFFFFFE)
        
        return bytes(header)
    
    def create_fat_sector(self):
        """FAT (File Allocation Table) 섹터 생성"""
        fat = bytearray(512)
        
        # FAT entries
        fat[0:4] = struct.pack('<L', 0xFFFFFFFE)    # FAT sector (end of chain)
        fat[4:8] = struct.pack('<L', 0xFFFFFFFF)    # Unused
        fat[8:12] = struct.pack('<L', 0xFFFFFFFE)   # Directory sector (end of chain)
        fat[12:16] = struct.pack('<L', 0xFFFFFFFE)  # Content sector (end of chain)
        
        # Fill rest with free sectors
        for i in range(4, 128):
            fat[i*4:(i+1)*4] = struct.pack('<L', 0x00000000)
        
        return bytes(fat)
    
    def create_directory_entry(self, name, entry_type, start_sector, size):
        """디렉토리 엔트리 생성"""
        entry = bytearray(128)
        
        # Name (UTF-16LE, max 64 bytes)
        name_utf16 = name.encode('utf-16le')[:62]
        entry[0:len(name_utf16)] = name_utf16
        entry[64:66] = struct.pack('<H', len(name_utf16) + 2)
        
        # Entry Type (1=Storage, 2=Stream, 5=Root)
        entry[66] = entry_type
        
        # Color (0=Red, 1=Black)
        entry[67] = 1
        
        # Left/Right Sibling Directory Entries
        entry[68:72] = struct.pack('<L', 0xFFFFFFFF)  # No left sibling
        entry[72:76] = struct.pack('<L', 0xFFFFFFFF)  # No right sibling
        
        # Child Directory Entry
        entry[76:80] = struct.pack('<L', 0xFFFFFFFF)  # No child
        
        # Starting Sector
        entry[116:120] = struct.pack('<L', start_sector)
        
        # Size
        entry[120:128] = struct.pack('<Q', size)
        
        return bytes(entry)
    
    def create_directory_sector(self):
        """디렉토리 섹터 생성"""
        directory = bytearray(512)
        
        # Root entry
        root_entry = self.create_directory_entry("Root Entry", 5, 0xFFFFFFFF, 0)
        directory[0:128] = root_entry
        
        # HWP document entry
        hwp_entry = self.create_directory_entry("PrvText", 2, 3, len(self.content.encode('utf-16le')))
        directory[128:256] = hwp_entry
        
        return bytes(directory)
    
    def create_content_sector(self):
        """문서 내용 섹터 생성"""
        content_bytes = self.content.encode('utf-16le')
        
        # Pad to sector boundary (512 bytes)
        content_sector = bytearray(512)
        content_sector[0:len(content_bytes)] = content_bytes
        
        return bytes(content_sector)
    
    def save_hwp(self, filename):
        """HWP 파일 저장"""
        try:
            with open(filename, 'wb') as f:
                # OLE 헤더 쓰기
                f.write(self.create_ole_header())
                
                # FAT 섹터 쓰기
                f.write(self.create_fat_sector())
                
                # 디렉토리 섹터 쓰기
                f.write(self.create_directory_sector())
                
                # 문서 내용 섹터 쓰기
                f.write(self.create_content_sector())
            
            return filename
            
        except Exception as e:
            print(f"HWP 파일 생성 중 오류: {e}")
            return None

def create_professional_iou():
    """전문적인 차용증 생성"""
    
    print("=== 전문 차용증 HWP 파일 생성기 ===")
    print("정확한 정보를 입력하세요. 빈 칸으로 두면 [  ] 형태로 표시됩니다.\n")
    
    # 채권자 정보
    print("📋 채권자(대여자) 정보:")
    creditor_name = input("  성명: ").strip() or "[채권자 성명]"
    creditor_id = input("  주민등록번호: ").strip() or "[주민등록번호]"
    creditor_address = input("  주소: ").strip() or "[채권자 주소]"
    creditor_phone = input("  연락처: ").strip() or "[연락처]"
    
    print("\n💰 채무자(차용자) 정보:")
    debtor_name = input("  성명: ").strip() or "[채무자 성명]"
    debtor_id = input("  주민등록번호: ").strip() or "[주민등록번호]"
    debtor_address = input("  주소: ").strip() or "[채무자 주소]"
    debtor_phone = input("  연락처: ").strip() or "[연락처]"
    
    print("\n💵 차용 조건:")
    amount_num = input("  차용금액(숫자, 원): ").strip() or "[금액]"
    amount_text = input("  차용금액(한글): ").strip() or "[한글금액]"
    interest_rate = input("  이자율(예: 연 5%): ").strip() or "연 [  ]%"
    due_date = input("  상환기일(예: 2025년 12월 31일): ").strip() or "[상환일]"
    payment_method = input("  상환방법: ").strip() or "[상환방법]"
    
    # 현재 날짜
    current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
    
    # 차용증 내용 생성
    content = f"""




                                    차    용    증




채권자 (대여자)
    성    명: {creditor_name}
    주민등록번호: {creditor_id}
    주    소: {creditor_address}
    연 락 처: {creditor_phone}


채무자 (차용자)  
    성    명: {debtor_name}
    주민등록번호: {debtor_id}
    주    소: {debtor_address}
    연 락 처: {debtor_phone}


차용내용
    차용금액: 금 {amount_text}원정 (₩{amount_num}원)
    이 자 율: {interest_rate}
    상환기일: {due_date}
    상환방법: {payment_method}


약정사항
1. 차용자는 위 기재 금액을 위 상환기일까지 채권자에게 지급하기로 합니다.

2. 차용자가 상환기일을 위반할 경우에는 그 다음날부터 완제일까지 
   연체이자로 연 10%를 가산하여 지급하기로 합니다.

3. 본 차용에 관하여 분쟁이 발생할 경우에는 채권자의 주소지 관할법원을 
   합의관할법원으로 합니다.

4. 본 차용증은 채권자와 채무자가 각각 1통씩 보관합니다.




                                                작성일: {current_date}




            채권자 (대여자): {creditor_name}  ________________ (인)




            채무자 (차용자): {debtor_name}  ________________ (인)




※ 주의사항
- 본 차용증은 법적 효력이 있는 문서입니다.
- 정확한 정보 기입 후 반드시 서명 및 날인하시기 바랍니다.
- 공증을 받으시면 법적 효력이 더욱 강화됩니다.
- 금전거래 시에는 계좌이체를 통해 객관적 증거를 남기시기 바랍니다.
"""
    
    # HWP 문서 생성
    hwp_doc = HWPDocument()
    hwp_doc.content = content
    
    # 미리보기
    print("\n" + "="*60)
    print("📄 생성된 차용증 미리보기")
    print("="*60)
    print(content)
    print("="*60)
    
    # 파일 저장
    hwp_filename = hwp_doc.save_hwp("/workspace/차용증.hwp")
    
    # 텍스트 파일도 저장 (백업용)
    with open("/workspace/차용증.txt", 'w', encoding='utf-8') as f:
        f.write(content)
    
    if hwp_filename:
        print(f"\n✅ HWP 파일이 성공적으로 생성되었습니다: {hwp_filename}")
    else:
        print("\n❌ HWP 파일 생성에 실패했습니다.")
    
    print(f"✅ 텍스트 파일이 생성되었습니다: /workspace/차용증.txt")
    
    print("\n📌 생성 완료!")
    print("🔍 파일을 확인하시고 필요한 부분을 수정하여 사용하세요.")
    
    return hwp_filename

if __name__ == "__main__":
    create_professional_iou()