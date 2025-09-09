#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import struct
import datetime
import os

def create_hwp_iou():
    """차용증 HWP 파일을 자동으로 생성"""
    
    # 현재 날짜
    current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
    
    # 차용증 템플릿 (표준 양식)
    content = f"""




                                    차    용    증




채권자 (대여자)
    성    명: [                    ]
    주민등록번호: [              -               ]
    주    소: [                                                    ]
    연 락 처: [                    ]


채무자 (차용자)  
    성    명: [                    ]
    주민등록번호: [              -               ]
    주    소: [                                                    ]
    연 락 처: [                    ]


차용내용
    차용금액: 금 [                    ]원정 (₩[            ]원)
    이 자 율: 연 [    ]%
    상환기일: [        ]년 [  ]월 [  ]일
    상환방법: [                              ]


약정사항
1. 차용자는 위 기재 금액을 위 상환기일까지 채권자에게 지급하기로 합니다.

2. 차용자가 상환기일을 위반할 경우에는 그 다음날부터 완제일까지 
   연체이자로 연 10%를 가산하여 지급하기로 합니다.

3. 본 차용에 관하여 분쟁이 발생할 경우에는 채권자의 주소지 관할법원을 
   합의관할법원으로 합니다.

4. 본 차용증은 채권자와 채무자가 각각 1통씩 보관합니다.

5. 기타 특약사항:
   [                                                              ]
   [                                                              ]




                                                작성일: {current_date}




            채권자 (대여자): [            ]  ________________ (인)




            채무자 (차용자): [            ]  ________________ (인)




※ 주의사항 및 법적 고지
- 본 차용증은 법적 효력이 있는 문서입니다.
- 정확한 정보 기입 후 반드시 서명 및 날인하시기 바랍니다.
- 공증을 받으시면 법적 효력이 더욱 강화됩니다.
- 금전거래 시에는 계좌이체를 통해 객관적 증거를 남기시기 바랍니다.
- 법정 최고이율(연 24%)을 초과하는 이자는 무효입니다.
- 원본은 채권자가, 사본은 채무자가 보관하시기 바랍니다.
"""
    
    return content

def create_simple_hwp_file(content, filename):
    """간단한 HWP 파일 구조 생성"""
    try:
        # HWP 파일의 기본 OLE 구조
        with open(filename, 'wb') as f:
            # OLE 복합 문서 헤더
            ole_header = bytearray(512)
            
            # OLE 시그니처
            ole_header[0:8] = b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'
            
            # 기본 OLE 헤더 설정
            ole_header[22:24] = struct.pack('<H', 0x003E)  # Minor Version
            ole_header[24:26] = struct.pack('<H', 0x003E)  # Major Version  
            ole_header[26:28] = struct.pack('<H', 0xFFFE)  # Byte Order
            ole_header[28:30] = struct.pack('<H', 0x0009)  # Sector Size (512 bytes)
            ole_header[30:32] = struct.pack('<H', 0x0006)  # Mini Sector Size (64 bytes)
            
            # 섹터 정보
            ole_header[44:48] = struct.pack('<L', 1)       # Number of Directory Sectors
            ole_header[48:52] = struct.pack('<L', 1)       # Number of FAT Sectors
            ole_header[52:56] = struct.pack('<L', 2)       # Directory First Sector
            ole_header[60:64] = struct.pack('<L', 0xFFFFFFFE)  # Mini FAT First Sector
            ole_header[64:68] = struct.pack('<L', 0)       # Number of Mini FAT Sectors
            ole_header[68:72] = struct.pack('<L', 0xFFFFFFFE)  # First Difat Sector
            ole_header[72:76] = struct.pack('<L', 0)       # Number of Difat Sectors
            
            # DIFAT
            ole_header[76:80] = struct.pack('<L', 0)       # FAT sector 0
            for i in range(1, 109):
                ole_header[76 + i*4:76 + i*4 + 4] = struct.pack('<L', 0xFFFFFFFE)
            
            f.write(ole_header)
            
            # FAT 섹터
            fat_sector = bytearray(512)
            fat_sector[0:4] = struct.pack('<L', 0xFFFFFFFE)    # End of chain
            fat_sector[4:8] = struct.pack('<L', 0xFFFFFFFF)    # Unused
            fat_sector[8:12] = struct.pack('<L', 0xFFFFFFFE)   # Directory end of chain
            fat_sector[12:16] = struct.pack('<L', 0xFFFFFFFE)  # Content end of chain
            
            for i in range(4, 128):
                fat_sector[i*4:(i+1)*4] = struct.pack('<L', 0x00000000)
                
            f.write(fat_sector)
            
            # 디렉토리 섹터
            directory_sector = bytearray(512)
            
            # Root Entry
            root_name = "Root Entry".encode('utf-16le').ljust(64, b'\x00')
            directory_sector[0:64] = root_name
            directory_sector[64:66] = struct.pack('<H', 22)  # Name length
            directory_sector[66] = 5  # Root storage type
            directory_sector[67] = 1  # Color (black)
            directory_sector[68:72] = struct.pack('<L', 0xFFFFFFFF)  # Left sibling
            directory_sector[72:76] = struct.pack('<L', 0xFFFFFFFF)  # Right sibling  
            directory_sector[76:80] = struct.pack('<L', 1)  # Child (PrvText entry)
            directory_sector[116:120] = struct.pack('<L', 0xFFFFFFFF)  # Start sector
            directory_sector[120:128] = struct.pack('<Q', 0)  # Size
            
            # PrvText Entry (HWP text content)
            content_bytes = content.encode('utf-16le')
            prvtext_name = "PrvText".encode('utf-16le').ljust(64, b'\x00')
            directory_sector[128:192] = prvtext_name
            directory_sector[192:194] = struct.pack('<H', 16)  # Name length
            directory_sector[194] = 2  # Stream type
            directory_sector[195] = 0  # Color (red)
            directory_sector[196:200] = struct.pack('<L', 0xFFFFFFFF)  # Left sibling
            directory_sector[200:204] = struct.pack('<L', 0xFFFFFFFF)  # Right sibling
            directory_sector[204:208] = struct.pack('<L', 0xFFFFFFFF)  # Child
            directory_sector[244:248] = struct.pack('<L', 3)  # Start sector
            directory_sector[248:256] = struct.pack('<Q', len(content_bytes))  # Size
            
            f.write(directory_sector)
            
            # 문서 내용 섹터
            content_sector = bytearray(512)
            content_sector[0:len(content_bytes)] = content_bytes
            f.write(content_sector)
            
        return True
        
    except Exception as e:
        print(f"HWP 파일 생성 오류: {e}")
        return False

def main():
    """메인 함수"""
    print("차용증 HWP 파일을 생성합니다...")
    
    # 차용증 내용 생성
    iou_content = create_hwp_iou()
    
    # HWP 파일 생성
    hwp_filename = "/workspace/차용증.hwp"
    txt_filename = "/workspace/차용증.txt"
    
    # HWP 파일 생성 시도
    if create_simple_hwp_file(iou_content, hwp_filename):
        print(f"✅ HWP 파일 생성 완료: {hwp_filename}")
    else:
        print("❌ HWP 파일 생성 실패")
    
    # 텍스트 파일 생성 (백업 및 미리보기용)
    try:
        with open(txt_filename, 'w', encoding='utf-8') as f:
            f.write(iou_content)
        print(f"✅ 텍스트 파일 생성 완료: {txt_filename}")
    except Exception as e:
        print(f"❌ 텍스트 파일 생성 실패: {e}")
    
    print("\n📄 생성된 차용증 미리보기:")
    print("=" * 60)
    print(iou_content)
    print("=" * 60)
    
    print("\n📌 사용 안내:")
    print("1. 생성된 HWP 파일을 한글(HWP)로 열어서 편집하세요.")
    print("2. [ ] 부분에 정확한 정보를 기입하세요.")
    print("3. 채권자와 채무자가 직접 서명하고 날인하세요.")
    print("4. 필요시 공증을 받아 법적 효력을 강화하세요.")
    print("5. 원본은 채권자가, 사본은 채무자가 보관하세요.")

if __name__ == "__main__":
    main()