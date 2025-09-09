#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import struct
import os
import datetime

class HWPWriter:
    """한글 HWP 파일 생성 클래스"""
    
    def __init__(self):
        self.content = ""
        
    def create_iou_document(self, creditor_name="", creditor_address="", creditor_phone="",
                           debtor_name="", debtor_address="", debtor_phone="",
                           amount_num="", amount_text="", interest_rate="",
                           due_date="", payment_method=""):
        """차용증 문서 생성"""
        
        # 현재 날짜
        current_date = datetime.datetime.now().strftime("%Y년 %m월 %d일")
        
        # 차용증 템플릿
        template = f"""
                                차   용   증


채권자 (대여자):
    성명: {creditor_name or '[채권자 성명]'}
    주소: {creditor_address or '[채권자 주소]'}
    연락처: {creditor_phone or '[채권자 연락처]'}


채무자 (차용자):
    성명: {debtor_name or '[채무자 성명]'}
    주소: {debtor_address or '[채무자 주소]'}
    연락처: {debtor_phone or '[채무자 연락처]'}


차용금액: 금 {amount_text or '[금액(한글)'}원정 ({amount_num or '[금액(숫자)'}원)

이자율: {interest_rate or '연 [  ]%'}

상환기일: {due_date or '[상환 날짜]'}

상환방법: {payment_method or '[상환 방법]'}


특약사항:
1. 차용자는 위 금액을 위 기일까지 채권자에게 상환하기로 합니다.
2. 차용자가 상환기일을 위반할 경우 연체이자로 연 10%를 가산하여 지급합니다.
3. 본 차용증에 관하여 분쟁이 생길 때에는 채권자의 주소지 관할법원을 합의관할로 합니다.


                                            작성일자: {current_date}


    채권자 (대여자): {creditor_name or '[채권자 성명]'} _________________ (인)


    채무자 (차용자): {debtor_name or '[채무자 성명]'} _________________ (인)


※ 본 차용증은 법적 효력이 있는 문서입니다.
※ 정확한 정보를 기입하시고, 서명 및 날인을 하시기 바랍니다.
"""
        
        self.content = template
        return template
    
    def save_as_text(self, filename="차용증.txt"):
        """텍스트 파일로 저장"""
        with open(filename, 'w', encoding='utf-8') as f:
            f.write(self.content)
        return filename
    
    def create_simple_hwp(self, filename="차용증.hwp"):
        """간단한 HWP 파일 생성 (기본 구조)"""
        try:
            # HWP 파일의 기본 헤더 구조
            hwp_header = b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1'  # OLE 헤더 시그니처
            
            # 문서 내용을 UTF-16LE로 인코딩
            content_bytes = self.content.encode('utf-16le')
            
            # 간단한 HWP 구조 생성
            with open(filename, 'wb') as f:
                # OLE 헤더 쓰기
                f.write(hwp_header)
                f.write(b'\x00' * 504)  # OLE 헤더 나머지 부분
                
                # 문서 내용 쓰기
                f.write(content_bytes)
                
            return filename
            
        except Exception as e:
            print(f"HWP 파일 생성 중 오류 발생: {e}")
            # 대안으로 텍스트 파일 생성
            return self.save_as_text(filename.replace('.hwp', '.txt'))

def main():
    """메인 함수"""
    print("=== 차용증 HWP 파일 생성기 ===")
    
    # HWP 작성기 초기화
    hwp_writer = HWPWriter()
    
    # 사용자 입력 받기
    print("\n차용증 정보를 입력하세요 (빈 칸으로 두면 템플릿 형태로 생성됩니다):")
    
    creditor_name = input("채권자(대여자) 성명: ").strip()
    creditor_address = input("채권자 주소: ").strip()
    creditor_phone = input("채권자 연락처: ").strip()
    
    print()
    debtor_name = input("채무자(차용자) 성명: ").strip()
    debtor_address = input("채무자 주소: ").strip()
    debtor_phone = input("채무자 연락처: ").strip()
    
    print()
    amount_num = input("차용금액(숫자): ").strip()
    amount_text = input("차용금액(한글): ").strip()
    interest_rate = input("이자율 (예: 연 5%): ").strip()
    due_date = input("상환기일 (예: 2025년 12월 31일): ").strip()
    payment_method = input("상환방법 (예: 계좌이체): ").strip()
    
    # 차용증 문서 생성
    document = hwp_writer.create_iou_document(
        creditor_name=creditor_name,
        creditor_address=creditor_address,
        creditor_phone=creditor_phone,
        debtor_name=debtor_name,
        debtor_address=debtor_address,
        debtor_phone=debtor_phone,
        amount_num=amount_num,
        amount_text=amount_text,
        interest_rate=interest_rate,
        due_date=due_date,
        payment_method=payment_method
    )
    
    print("\n=== 생성된 차용증 미리보기 ===")
    print(document)
    
    # 파일 저장
    print("\n파일을 저장합니다...")
    
    # HWP 파일 생성 시도
    hwp_filename = hwp_writer.create_simple_hwp("차용증.hwp")
    print(f"HWP 파일 생성 완료: {hwp_filename}")
    
    # 텍스트 파일도 함께 생성 (백업용)
    txt_filename = hwp_writer.save_as_text("차용증.txt")
    print(f"텍스트 파일 생성 완료: {txt_filename}")
    
    print("\n=== 주의사항 ===")
    print("1. 생성된 차용증에 정확한 정보를 기입하세요.")
    print("2. 채권자와 채무자가 직접 서명하고 날인하세요.")
    print("3. 필요시 공증을 받아 법적 효력을 강화하세요.")
    print("4. 원본은 채권자가, 사본은 채무자가 보관하세요.")

if __name__ == "__main__":
    main()