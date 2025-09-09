#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import struct
import datetime
import os

def create_hwp_file(content, filename):
    """HWP 파일 생성 함수"""
    try:
        with open(filename, 'wb') as f:
            # OLE 복합 문서 헤더
            ole_header = bytearray(512)
            ole_header[0:8] = b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'
            ole_header[22:24] = struct.pack('<H', 0x003E)
            ole_header[24:26] = struct.pack('<H', 0x003E)
            ole_header[26:28] = struct.pack('<H', 0xFFFE)
            ole_header[28:30] = struct.pack('<H', 0x0009)
            ole_header[30:32] = struct.pack('<H', 0x0006)
            ole_header[44:48] = struct.pack('<L', 1)
            ole_header[48:52] = struct.pack('<L', 1)
            ole_header[52:56] = struct.pack('<L', 2)
            ole_header[60:64] = struct.pack('<L', 0xFFFFFFFE)
            ole_header[64:68] = struct.pack('<L', 0)
            ole_header[68:72] = struct.pack('<L', 0xFFFFFFFE)
            ole_header[72:76] = struct.pack('<L', 0)
            ole_header[76:80] = struct.pack('<L', 0)
            for i in range(1, 109):
                ole_header[76 + i*4:76 + i*4 + 4] = struct.pack('<L', 0xFFFFFFFE)
            f.write(ole_header)
            
            # FAT 섹터
            fat_sector = bytearray(512)
            fat_sector[0:4] = struct.pack('<L', 0xFFFFFFFE)
            fat_sector[4:8] = struct.pack('<L', 0xFFFFFFFF)
            fat_sector[8:12] = struct.pack('<L', 0xFFFFFFFE)
            fat_sector[12:16] = struct.pack('<L', 0xFFFFFFFE)
            for i in range(4, 128):
                fat_sector[i*4:(i+1)*4] = struct.pack('<L', 0x00000000)
            f.write(fat_sector)
            
            # 디렉토리 섹터
            directory_sector = bytearray(512)
            root_name = "Root Entry".encode('utf-16le').ljust(64, b'\x00')
            directory_sector[0:64] = root_name
            directory_sector[64:66] = struct.pack('<H', 22)
            directory_sector[66] = 5
            directory_sector[67] = 1
            directory_sector[68:72] = struct.pack('<L', 0xFFFFFFFF)
            directory_sector[72:76] = struct.pack('<L', 0xFFFFFFFF)
            directory_sector[76:80] = struct.pack('<L', 1)
            directory_sector[116:120] = struct.pack('<L', 0xFFFFFFFF)
            directory_sector[120:128] = struct.pack('<Q', 0)
            
            content_bytes = content.encode('utf-16le')
            prvtext_name = "PrvText".encode('utf-16le').ljust(64, b'\x00')
            directory_sector[128:192] = prvtext_name
            directory_sector[192:194] = struct.pack('<H', 16)
            directory_sector[194] = 2
            directory_sector[195] = 0
            directory_sector[196:200] = struct.pack('<L', 0xFFFFFFFF)
            directory_sector[200:204] = struct.pack('<L', 0xFFFFFFFF)
            directory_sector[204:208] = struct.pack('<L', 0xFFFFFFFF)
            directory_sector[244:248] = struct.pack('<L', 3)
            directory_sector[248:256] = struct.pack('<Q', len(content_bytes))
            f.write(directory_sector)
            
            # 문서 내용 섹터
            content_sector = bytearray(512)
            content_sector[0:len(content_bytes)] = content_bytes
            f.write(content_sector)
        return True
    except Exception as e:
        print(f"HWP 파일 생성 오류: {e}")
        return False

def create_standard_iou():
    """표준 차용증 양식"""
    current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
    
    content = f"""
                                    차    용    증


채권자: 성명 [            ] 주소 [                    ] 연락처 [            ]

채무자: 성명 [            ] 주소 [                    ] 연락처 [            ]

차용금액: 금 [            ]원정 (₩[        ]원)
이자율: 연 [  ]%    상환일: [    ]년 [  ]월 [  ]일

위 금액을 위 조건으로 차용하였음을 확인하며, 상환기일까지 변제할 것을 약정합니다.

                                            {current_date}

        채권자: [        ] _______ (인)    채무자: [        ] _______ (인)
"""
    return content

def create_detailed_iou():
    """상세 차용증 양식"""
    current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
    
    content = f"""
                                    차    용    증


채권자 (대여자)
    성    명: [                    ]        주민등록번호: [              -               ]
    주    소: [                                                    ]
    연 락 처: [                    ]        이 메 일: [                    ]

채무자 (차용자)  
    성    명: [                    ]        주민등록번호: [              -               ]
    주    소: [                                                    ]
    연 락 처: [                    ]        이 메 일: [                    ]

차용조건
    차용금액: 금 [                    ]원정 (₩[            ]원)
    이 자 율: 연 [    ]% (월 [    ]%)
    상환기일: [        ]년 [  ]월 [  ]일
    상환방법: □ 일시상환  □ 분할상환 ([  ]회)
    상환계좌: [은행명:        ] [계좌번호:                    ]

약정사항
1. 차용자는 위 금액을 상환기일까지 채권자에게 지급합니다.
2. 연체시 연체이자 연 10%를 가산 지급합니다.
3. 분쟁시 채권자 주소지 관할법원을 합의관할로 합니다.

특약사항: [                                                    ]

                                            작성일: {current_date}

        채권자: [            ] _________________ (인)

        채무자: [            ] _________________ (인)

        보증인: [            ] _________________ (인) (선택사항)
"""
    return content

def create_simple_iou():
    """간단 차용증 양식"""
    current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
    
    content = f"""
                        차   용   증

본인은 [        ]님께 금 [            ]원을 
[    ]년 [  ]월 [  ]일까지 상환하기로 약정하고 
이에 차용증을 작성합니다.

이자: 연 [  ]%
연체이자: 연 10%

                        {current_date}

    대여자: [        ] _______ (인)
    
    차용자: [        ] _______ (인)
"""
    return content

def create_business_iou():
    """사업자용 차용증 양식"""
    current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
    
    content = f"""
                                    차    용    증


채권자 (대여자)
    상    호: [                    ]        사업자등록번호: [   -  -     ]
    대 표 자: [                    ]        주민등록번호: [              -               ]
    주    소: [                                                    ]
    연 락 처: [                    ]

채무자 (차용자)  
    상    호: [                    ]        사업자등록번호: [   -  -     ]
    대 표 자: [                    ]        주민등록번호: [              -               ]
    주    소: [                                                    ]
    연 락 처: [                    ]

차용내용
    차용금액: 금 [                    ]원정 (₩[            ]원)
    차용목적: [                                        ]
    이 자 율: 연 [    ]%
    상환기일: [        ]년 [  ]월 [  ]일
    상환방법: [                              ]

담보 및 보증
    담    보: □ 무담보  □ 부동산담보  □ 기타 [            ]
    연 대 보 증: □ 없음  □ 있음 (보증인: [            ])

약정사항
1. 차용자는 위 금액을 상환기일까지 채권자에게 지급합니다.
2. 연체시 연체이자로 연 15%를 가산하여 지급합니다.
3. 분쟁시 채권자 주소지 관할법원을 합의관할로 합니다.
4. 본 차용에 관한 인지세는 차용자가 부담합니다.

                                            작성일: {current_date}

        채권자 (대여자): [            ] _________________ (인)

        채무자 (차용자): [            ] _________________ (인)
"""
    return content

def main():
    """메인 함수 - 다양한 차용증 양식 생성"""
    print("=== 차용증 HWP 파일 생성기 ===")
    print("다양한 형태의 차용증 양식을 생성합니다.\n")
    
    # 1. 표준 차용증
    standard_content = create_standard_iou()
    if create_hwp_file(standard_content, "/workspace/차용증_표준양식.hwp"):
        print("✅ 표준 차용증 HWP 생성 완료: 차용증_표준양식.hwp")
    with open("/workspace/차용증_표준양식.txt", 'w', encoding='utf-8') as f:
        f.write(standard_content)
    
    # 2. 상세 차용증
    detailed_content = create_detailed_iou()
    if create_hwp_file(detailed_content, "/workspace/차용증_상세양식.hwp"):
        print("✅ 상세 차용증 HWP 생성 완료: 차용증_상세양식.hwp")
    with open("/workspace/차용증_상세양식.txt", 'w', encoding='utf-8') as f:
        f.write(detailed_content)
    
    # 3. 간단 차용증
    simple_content = create_simple_iou()
    if create_hwp_file(simple_content, "/workspace/차용증_간단양식.hwp"):
        print("✅ 간단 차용증 HWP 생성 완료: 차용증_간단양식.hwp")
    with open("/workspace/차용증_간단양식.txt", 'w', encoding='utf-8') as f:
        f.write(simple_content)
    
    # 4. 사업자용 차용증
    business_content = create_business_iou()
    if create_hwp_file(business_content, "/workspace/차용증_사업자용.hwp"):
        print("✅ 사업자용 차용증 HWP 생성 완료: 차용증_사업자용.hwp")
    with open("/workspace/차용증_사업자용.txt", 'w', encoding='utf-8') as f:
        f.write(business_content)
    
    print("\n📋 생성된 차용증 양식:")
    print("1. 차용증_표준양식.hwp - 일반적인 개인간 차용증")
    print("2. 차용증_상세양식.hwp - 상세 정보가 포함된 차용증")
    print("3. 차용증_간단양식.hwp - 간단한 형태의 차용증")
    print("4. 차용증_사업자용.hwp - 사업자간 차용증")
    
    print("\n📌 사용 안내:")
    print("• HWP 파일을 한글(HWP)에서 열어 편집하세요")
    print("• [ ] 부분에 정확한 정보를 기입하세요")
    print("• 서명 및 날인을 반드시 하세요")
    print("• 공증을 받으면 법적 효력이 강화됩니다")
    print("• 법정 최고이율 연 24%를 초과하지 마세요")

if __name__ == "__main__":
    main()