lssMvcApp.controllerProvider.register("SysParentCompOptCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var _envid = localStorageService.get("userProfileData").EnvId;
    commonLssService.setTitle("Sys Processing Parent Co. Options");
    var CommonLabel = GetScreenLocalizationLabels("CommonLSS");
    $scope.Label = commonLssService.getCurrentLabels();
    var ParentcompanyId = 0;
    $scope.Yes = $scope.Label.Yes;
    $scope.No = $scope.Label.No;
    $scope.Save = $scope.Label.Save;
    $scope.BatchMailLabel = $scope.Label.lblBatchMail;
    $scope.isReqGuidelineAcceptance = false;
    $scope.isReqAdditionalDocsFirm = false;

    console.log($scope.Label);
    var ApprovalProcessdata = [{ text: "0 - No Approval Processing", value: "0" },
    { text: "1 - Basic Approval Process", value: "1" },
    { text: "2 - Multilevel Approval Without Recap", value: "2" },
    { text: "3 - Multilevel Approval With Recap", value: "3" } ];

    $("#txtInvReductionThreshold").kendoNumericTextBox({
        spinners: false,
        min: 0
    });

    $scope.InvReductionThreshold = $("#txtInvReductionThreshold").data("kendoNumericTextBox");

    var BudgetThresholdData = [];

    for (i = 5; i <= 100; i = i + 5) {
        BudgetThresholdData.push({ BudgetCode: i.toString() });
    }

    $("#lstBudgetThresholdPercentage").kendoMultiSelect({
        dataTextField: "BudgetCode",
        dataValueField: "BudgetCode",
        enforceMinLength: true,
        dataSource: BudgetThresholdData,
        autoClose: false,
    });

    $("#DpCurrency").kendoDropDownList({
        autoBind: false,
        enforceMinLength: true,
        dataTextField: "CurrencyCode",
        dataValueField: "CurrencyCode",
        dataSource: {
            serverFiltering: true,
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getDivisionCurrencyCodesAPI,
                        dataType: "json",
                        data: {
                            envID: _envid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {

                        }

                    });
                }
            }
        }
    });
    SetFocus('StatusY', 1000, 1);
    $("#DpApprovalProcess").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: ApprovalProcessdata
    });

    $("#DpCultureName").kendoDropDownList({
        autoBind: false,
        enforceMinLength: true,
        dataTextField: "Culture",
        dataValueField: "CultureID",
        dataSource: {
            serverFiltering: true,
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getcultureAPI,
                        dataType: "json",
                        data: {
                            iEnvID: _envid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                        }

                    });
                }
            }
        }
    });

    $("#txtTKAPPROVALEMAILADDRESSFROMDT").kendoDatePicker({

    });

    $("#lstRequireAdditionalDocsSelected").kendoMultiSelect({
        autoBind: false,
        enforceMinLength: true,
        dataTextField: "AdditionalDocumentDesc",
        dataValueField: "AdditionalDocumentId",
        dataSource: {
            serverFiltering: true,
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAdditionalDocumentTypesAPI,
                        dataType: "json",
                        data: {
                            iEnvID: _envid
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {

                        }

                    });
                }
            }
        }
    });

    var validator = $("#validateSysProcessingComOpt").kendoValidator({
        rules: {
            PWDMinLen: function (input) {
                var isValid = true;
                var Val = $('#txtPWDMinLen').val();
                if (input.is("[name=txtPWDMinLen]")) {
                    if (typeof Val == null || Val == "")
                        isValid = false;

                }
                return isValid;
            },

            PWDAgeMAX: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtPWDAgeMAX').val();
                if (input.is("[name=txtPWDAgeMAX]")) {
                    if (typeof ServiceRateVal == null || ServiceRateVal == "")
                        isValid = false;

                }
                return isValid;
            },
            LoginMaxAttempts: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtLoginMaxAttempts').val();
                if (input.is("[name=txtLoginMaxAttempts]")) {
                    if (typeof ServiceRateVal == null || ServiceRateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            SessionTimeOut: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtSessionTimeOut').val();
                if (input.is("[name=txtSessionTimeOut]")) {
                    if (typeof ServiceRateVal == null || ServiceRateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            NOOFNONREUSABLERECENTPWD: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtNOOFNONREUSABLERECENTPWD').val();
                if (input.is("[name=txtNOOFNONREUSABLERECENTPWD]")) {
                    if (typeof ServiceRateVal == null || ServiceRateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            ASSIGNAUDITORINVOICECOUNT: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtASSIGNAUDITORINVOICECOUNT').val();
                if (input.is("[name=txtASSIGNAUDITORINVOICECOUNT]")) {
                    if (typeof ServiceRateVal == null || ServiceRateVal == "")
                        isValid = false;
                }
                return isValid;
            },
            FromEmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtFromEmailAddress').val();
                if (input.is("[name=txtFromEmailAddress]")) {
                    if (!validEMailFormat(EmailAddVal))
                        isValid = false;
                }
                return isValid;
            },
            TKApprovalEmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtTKAPPROVALEMAILADDRESS').val();
                if (input.is("[name=txtTKAPPROVALEMAILADDRESS]")) {
                    var arr = new Array();
                    EmailAddVal = EmailAddVal.replace(/;/g, ",");
                    arr = EmailAddVal.split(',');
                    for (var i = 0; i < arr.length; i++) {
                        if (!validEMailFormat(arr[i].trim()))
                            return false;
                    }
                }
                return isValid;
            },
            QAReviewEmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtEMAILADDRESSFORANALYSISBYPASS').val();
                if (input.is("[name=txtEMAILADDRESSFORANALYSISBYPASS]")) {
                    if (!validEMailFormat(EmailAddVal))
                        isValid = false;
                }
                return isValid;
            },
            DTUEmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtEmailAddressForDTU').val();
                if (input.is("[name=txtEmailAddressForDTU]")) {
                    if (!validEMailFormat(EmailAddVal))
                        isValid = false;
                }
                return isValid;
            },
            DTUBCCEmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtBCCEmailAddressForDTU').val();
                if (input.is("[name=txtBCCEmailAddressForDTU]")) {
                    if (!validEMailFormat(EmailAddVal))
                        isValid = false;
                }
                return isValid;
            },
            DTUApprovalEmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtDDTUApprovalResponseEmailAddress').val();
                if (input.is("[name=txtDDTUApprovalResponseEmailAddress]")) {
                    if (!validEMailFormat(EmailAddVal))
                        isValid = false;
                }
                return isValid;
            },
        },
        messages: {
            PWDMinLen: "Password Minimum Length  can not be blank.",
            PWDAgeMAX: "Password Age Max can not be blank.",
            LoginMaxAttempts: "Login Max Attempts can not be blank.",
            SessionTimeOut: "Session Timeout can not be blank.",
            NOOFNONREUSABLERECENTPWD: "Non Reusable Recent Passwords can not be blank.",
            ASSIGNAUDITORINVOICECOUNT: "Invoice Limit for Assign Auditor  can not be blank.",
            FromEmailAddRule: "Invalid From Email Address.",
            TKApprovalEmailAddRule: "Invalid TK Approval Email Address.",
            QAReviewEmailAddRule: "Invalid Email Address for QA Review",
            DTUEmailAddRule: "Invalid DTU Email Address",
            DTUBCCEmailAddRule: "Invalid DTU BCC Email Address",
            DTUApprovalEmailAddRule: "Invalid DTU Approval Response Email Address"
        }
    }).data("kendoValidator");

    $http({
        method: 'GET',
        cache: false,
        url: getsystemparentcoAPI,
        params: {
            envId: _envid
        }
    }).success(function (data) {
        $scope.Data = data[0];
        console.log($scope.Data);
        $scope.InvReductionThreshold.value($scope.Data.TotalInvReductionThreshold);
        ParentcompanyId = data[0].PARENTCOMPANYID
        var TKApprovalEmaildate = kendo.parseDate(data[0].TKAPPROVALEMAILADDRESSFROMDT);
        if (TKApprovalEmaildate != null) {
            var todayDate = kendo.toString(TKApprovalEmaildate, 'MM/dd/yyyy');
            $("#txtTKAPPROVALEMAILADDRESSFROMDT").data("kendoDatePicker").value(todayDate);
            var arrIsCarrierCust = data[0].IsCarrierCust.split(',');

            if (arrIsCarrierCust.length > 0) {
                $scope.Data.IsCarrierCustrbt = arrIsCarrierCust[0];
                if (arrIsCarrierCust[0] == "Y") {
                    $("#lblReserveBatchMail").show();
                    if (arrIsCarrierCust.length > 1) {
                        if (arrIsCarrierCust[1] == "Y")
                            $("#chkReserveBatchMail").prop('checked', true);
                    }
                }
                else
                    $("#lblReserveBatchMail").hide();
            }
            else
                $scope.Data.IsCarrierCustrbt = "Y";
        }
        if (data[0].LOCALEID == 0) {
            data[0].LOCALEID = 1;
        }
        $('#DpCultureName').data("kendoDropDownList").value(data[0].LOCALEID);

        if (data[0].BASECURRENCYCD == "") {
            data[0].BASECURRENCYCD = "USD";
        }
        if (data[0].RequireGuidelineAcceptancInd == "Y") {
            $scope.isReqGuidelineAcceptance = true;
        }
        if (data[0].RequireAdditionalDocsFirmInd == "Y") {
            $scope.isReqAdditionalDocsFirm = true;
        }

        console.log(data[0].APPROVALWORKFLOWCD);

        $('#DpCurrency').data("kendoDropDownList").value(data[0].BASECURRENCYCD);
        $('#DpApprovalProcess').data("kendoDropDownList").value(data[0].USEAPPROVALPROCESS);
        $('#lstBudgetThresholdPercentage').data("kendoMultiSelect").value($scope.Data.BudgetThresholdPercentage.split(","));
        $('#lstRequireAdditionalDocsSelected').data("kendoMultiSelect").value($scope.Data.RequireAdditionalDocsSelectedValues.split(","));


    }).error(function (data) {
        console.log(data);

    });
    $scope.SaveOptions = function () {
        var APPROVALWORKFLOWCD = $scope.Data.APPROVALWORKFLOWCD === undefined ? '' : $scope.Data.APPROVALWORKFLOWCD;
        var PWDMINLEN = $scope.Data.PWDMINLEN === undefined ? 0 : $scope.Data.PWDMINLEN;
        var PWDAGEMAX = $scope.Data.PWDAGEMAX === undefined ? 0 : $scope.Data.PWDAGEMAX;
        var LOGINMAXATTEMPTS = $scope.Data.LOGINMAXATTEMPTS === undefined ? 4 : $scope.Data.LOGINMAXATTEMPTS;
        var SESSIONTIMOUT = $scope.Data.SESSIONTIMOUT === undefined ? 60 : $scope.Data.SESSIONTIMOUT;
        var DEFAULTLINEITEMTAB = $scope.Data.DEFAULTLINEITEMTAB === undefined ? ' ' : $scope.Data.DEFAULTLINEITEMTAB;
        var FromEmailAddress = $scope.Data.FromEmailAddress === undefined ? '' : $scope.Data.FromEmailAddress;
        var NOOFNONREUSABLERECENTPWD = $scope.Data.NOOFNONREUSABLERECENTPWD === undefined ? '' : $scope.Data.NOOFNONREUSABLERECENTPWD;
        var MHURL = $scope.Data.MHURL === undefined ? '' : $scope.Data.MHURL;
        var TKAPPROVALEMAILADDRESS = $scope.Data.TKAPPROVALEMAILADDRESS === undefined ? '' : $scope.Data.TKAPPROVALEMAILADDRESS;
        var ASSIGNAUDITORINVOICECOUNT = $scope.Data.ASSIGNAUDITORINVOICECOUNT === undefined ? 0 : $scope.Data.ASSIGNAUDITORINVOICECOUNT;
        var INCLUDECLAIMNUMBERINEMAILNOTIFICATION = $scope.Data.INCLUDECLAIMNUMBERINEMAILNOTIFICATION === undefined ? '' : $scope.Data.INCLUDECLAIMNUMBERINEMAILNOTIFICATION;
        var EMAILADDRESSFORANALYSISBYPASS = $scope.Data.EMAILADDRESSFORANALYSISBYPASS === undefined ? '' : $scope.Data.EMAILADDRESSFORANALYSISBYPASS;
        var EMAILADDRESSFORDTU = $scope.Data.EMAILADDRESSFORDTU === undefined ? '' : $scope.Data.EMAILADDRESSFORDTU;
        var BCCEMAILADDRESSFORDTU = $scope.Data.BCCEMAILADDRESSFORDTU === undefined ? '' : $scope.Data.BCCEMAILADDRESSFORDTU;
        var DTUAPPROVALRESPONSEEMAILADDRESS = $scope.Data.DTUAPPROVALRESPONSEEMAILADDRESS === undefined ? '' : $scope.Data.DTUAPPROVALRESPONSEEMAILADDRESS;
        var DTUAPPROVALRESPONSEPHONE = $scope.Data.DTUAPPROVALRESPONSEPHONE === undefined ? '' : $scope.Data.DTUAPPROVALRESPONSEPHONE;
        var Currency = $('#DpCurrency').data("kendoDropDownList").value();
        var ApprovalProcess = $('#DpApprovalProcess').data("kendoDropDownList").value();
        var CultureName = $('#DpCultureName').data("kendoDropDownList").value();
        var BudgetThresholdPercentageValues = $('#lstBudgetThresholdPercentage').data("kendoMultiSelect").value().join();
        var ReqAdditionalDocsSelectedValues = $('#lstRequireAdditionalDocsSelected').data("kendoMultiSelect").value().join();
        var PwdMaxSingleDayChanges = $scope.Data.PwdMaxSingleDayChanges;
        var PwdResetMaxAttempts = $scope.Data.PwdResetMaxAttempts;
        var CarrierCust = $scope.Data.IsCarrierCustrbt;
        var DocMaxSizeUpload = $scope.Data.DocMaxSizeUpload;
        var SetJurisdlocaslossloc = $scope.Data.SetJurisdlocaslossloc;
        var MatterAcceptanceRequiredforBudgetStsff = $scope.Data.MatterAcceptanceRequiredforBudgetStsff;
        var ShowMatterorExceptionnotestoLawFirm = $scope.Data.ShowMatterorExceptionnotestoLawFirm;
        if ($scope.Data.IsCarrierCustrbt == "Y") {
            if ($("#chkReserveBatchMail").is(":checked"))
                CarrierCust = CarrierCust + ",Y";
        }

        $.ajax({
            dataType: "JSON",
            type: 'POST',
            contentType: 'application/json; charset=utf-8',
            cache: false,
            url: updatesystemparentcoAPI,
            data: JSON.stringify({
                envId: _envid,
                ParentCompanyId: ParentcompanyId,
                ClaimRepsByParentCompanyInd: $scope.Data.CLAIMREPSBYPARENTCOMPANYIND,
                CommentEditInd: $scope.Data.COMMENTEDITIND,
                ApprovalWorkflowCode: APPROVALWORKFLOWCD,
                BgtNotifyInd: $scope.Data.BGTNOTIFYIND,
                BgtMandatoryLevelInd: $scope.Data.BGTMANDATORYLEVELIND,
                QaReviewInd: $scope.Data.QAREVIEWIND,
                InvoiceSubmissionNotifyInd: $scope.Data.INVOICESUBMISSIONNOTIFYIND,
                PwdMinLen: PWDMINLEN,
                PwdAgeMax: PWDAGEMAX,
                PwdNonalphaInd: $scope.Data.PWDNONALPHAIND,
                LoginMaxAttempts: LOGINMAXATTEMPTS,
                SessionTimout: SESSIONTIMOUT,
                DefaultLineitemTab: DEFAULTLINEITEMTAB,
                TollFreeTitleInd: $scope.Data.TOLLFREETITLEIND,
                IsCarrierCust: CarrierCust,
                FromEmailAddress: FromEmailAddress,
                NoOfNonreusableRecentPWD: NOOFNONREUSABLERECENTPWD,
                MHURL: MHURL,
                DisplayPWDReset: $scope.Data.Displaypwdreset,
                TKApprovalEmailAddress: TKAPPROVALEMAILADDRESS,
                TKApprovalEmailAddressFromDT: kendo.toString($("#txtTKAPPROVALEMAILADDRESSFROMDT").data("kendoDatePicker").value(), 'MM/dd/yyyy'),
                LSSRmxFirmProcessingIND: $scope.Data.LSSRMXFIRMPROCESSINGIND,
                PayDTCheckNumberColumnInd: $scope.Data.PayDTCheckNumberColumnInd,
                AssignAuditorInvoiceCount: ASSIGNAUDITORINVOICECOUNT,
                UseApprovalProcess: ApprovalProcess,
                TaxIDReqIND: $scope.Data.TAXIDREQIND,
                BaseCurrencyCD: Currency,
                IncludeClaimNumberInEmailNotification: INCLUDECLAIMNUMBERINEMAILNOTIFICATION,
                EmailAddressForAnalysisBypass: EMAILADDRESSFORANALYSISBYPASS,
                LocaleId: CultureName,
                AchProcessingIND: $scope.Data.ACHPROCESSINGIND,
                SaveLOBonMatterIND: $scope.Data.SAVELOBONMATTERIND,
                EmailAddressForDTU: EMAILADDRESSFORDTU,
                BccEmailAddressForDTU: BCCEMAILADDRESSFORDTU,
                DTUApprovalResponseEmailAddress: DTUAPPROVALRESPONSEEMAILADDRESS,
                DTUApprovalResponsePhone: DTUAPPROVALRESPONSEPHONE,
                DataexchangeConfig: $scope.Data.DATAEXCHANGECONFIG,
                ShowEmailHeaderInfoInd: $scope.Data.ShowEmailHeaderInfoInd,
                TotalInvReductionThreshold: $scope.InvReductionThreshold.value(),
                SendEmailNotifForMMInd: $scope.Data.SendEmailNotifForMMInd,
                BarAdmittanceDateInd: $scope.Data.BarAdmittanceDateInd,
                YearsOfExperienceInd: $scope.Data.YearsOfExperienceInd,
                TrialDateNotificationDays: $scope.Data.TrialDateNotificationDays,
                ClaimHandlerInd: $scope.Data.ClaimHandlerInd,
                LeadAttorneyInd: $scope.Data.LeadAttorneyInd,
                FirmOfficeContactInd: $scope.Data.FirmOfficeContactInd,
                DisplayPrevRecapRptInTab: $scope.Data.DisplayPrevRecapRptInTab,
                ExpandFilterSearchInd: $scope.Data.ExpandFilterSearchInd,
                UseParentMatterDeductible: $scope.Data.UseParentMatterDeductible,
                BudgetThresholdPercentage: BudgetThresholdPercentageValues,
                DisplayDiversityFieldInd: $scope.Data.DISPLAYDIVERSITYFIELDIND,
                PwdMaxSingleDayChanges: PwdMaxSingleDayChanges,
                PwdResetMaxAttempts: PwdResetMaxAttempts,
                ICARAPPROVALFORBUDGETIND: $scope.Data.ICARAPPROVALFORBUDGETIND,
                GLBCCAPPLYTOALLINVWHENMATTERLEVELON: $scope.Data.GLBCCAPPLYTOALLINVWHENMATTERLEVELON,
                DocMaxSizeUpload: DocMaxSizeUpload,
                SendEmailToSecondaryClaimRepInd: $scope.Data.SendEmailToSecondaryClaimRepInd,
                SetJurisdlocaslossloc: $scope.Data.SETJURISDLOCASLOSSLOC,
                MatterAcceptanceRequiredforBudgetStsff: $scope.Data.MatterAcceptanceRequiredforBudgetStsff,
                ShowOnlyFRlineitemsinFirmResponse: $scope.Data.ShowOnlyFRlineitemsinFirmResponse,
                ShowMatterIdAsLink: $scope.Data.ShowMatterIdAsLink,
                AllowMatterRateEditableInStaffingFirmSide: $scope.Data.AllowMatterRateEditableInStaffingFirmSide,
                AllowTCReconPhase: $scope.Data.AllowTCReconPhase,
                SetManagerThreholdAmount: $scope.Data.SetManagerThreholdAmount,
                OnlyQAreviewinvoicesforClaimRepintodo: $scope.Data.OnlyQAreviewinvoicesforClaimRepintodo,
                ShowMatterorExceptionnotestoLawFirm: $scope.Data.ShowMatterorExceptionnotestoLawFirm,
                CopyDocToClonedMatter: $scope.Data.CopyDocToClonedMatter,
                AutoBudgetApprovalIND: $scope.Data.AutoBudgetApprovalIND,
                AutoBudgetApprovalAmount: $scope.Data.AutoBudgetApprovalAmount,
                InterimreportReminder: $scope.Data.InterimreportReminder,
                AllowDMDocsViewFromInvoices: $scope.Data.AllowDMDocsViewFromInvoices,
                AllowBudgetViewFromInvoices: $scope.Data.AllowBudgetViewFromInvoices,
                DisplayBudgetStaffingNotesonLineItems: $scope.Data.DisplayBudgetStaffingNotesonLineItems,
                BoldFontCC: $scope.Data.BoldFontCC,
                AllowCustomComments: $scope.Data.AllowCustomComments,
                TODO_NRR_NEW: $scope.Data.TODO_NRR_NEW,
                RetentionNrr: $scope.Data.RetentionNrr,
                RetentionEmail: $scope.Data.RetentionEmail,
                AutoCloseNonBilledMatters: $scope.Data.AutoCloseNonBilledMatters,
                TurnOffHoverHelpInInvoicePhases: $scope.Data.TurnOffHoverHelpInInvoicePhases,
                AllowTrailDateReminderForLawfirm: $scope.Data.AllowTrailDateReminderForLawfirm,
                InterimRepByICARReminder: $scope.Data.InterimRepByICARReminder,
                EnableLegalFeatures: $scope.Data.EnableLegalFeatures,
                ApplyAIOnCCInd: $scope.Data.ApplyAIOnCCInd,
                ALLOW_CLONE_MATTER: $scope.Data.ALLOW_CLONE_MATTER,
                APPEAL_RULES_IND: $scope.Data.APPEAL_RULES_IND,
                EnableAutomaticBCCMatterNotes: $scope.Data.EnableAutomaticBCCMatterNotes,
                ShowBudgetDocOnBudgetScreen: $scope.Data.ShowBudgetDocOnBudgetScreen,
                ShowBudgetTypeInd: $scope.Data.ShowBudgetTypeInd,
                ShowBracketInfoInSettlement: $scope.Data.ShowBracketInfoInSettlement,
                RequireGuidelineAcceptancInd: $scope.Data.RequireGuidelineAcceptancInd,
                RequireAdditionalDocsFirmInd: $scope.Data.RequireAdditionalDocsFirmInd,
                RequireAdditionalDocsSelectedValues: ReqAdditionalDocsSelectedValues,
                ShowDepositionOnMIP: $scope.Data.ShowDepositionOnMIP,
                AllowLineItemMaintain: $scope.Data.AllowLineItemMaintain,
                EDIT_DECLINED_RATES_IND: $scope.Data.EDIT_DECLINED_RATES_IND,
                EnableMannualsubmissionForUnapprovedMat: $scope.Data.EnableMannualsubmissionForUnapprovedMat,
                AllowSecondaryClaimRepInd: $scope.Data.AllowSecondaryClaimRepInd,
                LinkLawFirmwithDivisionInd: $scope.Data.LinkLawFirmwithDivisionInd,
                EnableFirmNotificationInDocumentManagement: $scope.Data.EnableFirmNotificationInDocumentManagement,
            }),
            success: function (data) {
                showLssNotification('', 'The values have been sucessfully saved.', 'success');
            },
            error: function (data) {
                console.log(data);
            }
        });
    };

    $('input[name=rbt10]').change(function () {

        if ($scope.Data.IsCarrierCustrbt == "Y") {
            $("#lblReserveBatchMail").show();
            $("#chkReserveBatchMail").removeAttr('checked');
        }
        else
            $("#lblReserveBatchMail").hide();
    });

    
    $scope.ReqGuidelineAcceptancChange = function (e) {
        if ($("#RequireGuidelineAcceptancYES")[0].checked) {
            $scope.isReqGuidelineAcceptance = true;
            $scope.Data.RequireAdditionalDocsFirmInd = "N";
            $scope.isReqAdditionalDocsFirm = false;
            $scope.Data.RequireAdditionalDocsSelectedValues = "";
            $('#lstRequireAdditionalDocsSelected').data("kendoMultiSelect").value($scope.Data.RequireAdditionalDocsSelectedValues.split(","));
        }
        else {
            $scope.isReqGuidelineAcceptance = false;
            $scope.isReqAdditionalDocsFirm = false;
        }
    }

    $scope.ReqAdditionalDocsFirmChange = function (e) {
        if ($("#RequireAdditionalDocsFirmYES")[0].checked) {
            $scope.isReqAdditionalDocsFirm = true;
            $scope.Data.RequireAdditionalDocsSelectedValues = "";
            $('#lstRequireAdditionalDocsSelected').data("kendoMultiSelect").value($scope.Data.RequireAdditionalDocsSelectedValues.split(","));
        }
        else {
            $scope.isReqAdditionalDocsFirm = false;
            $scope.Data.RequireAdditionalDocsSelectedValues = "";
            $('#lstRequireAdditionalDocsSelected').data("kendoMultiSelect").value($scope.Data.RequireAdditionalDocsSelectedValues.split(","));
        }
    }

    $scope.DefaultOptions = function () {
        $scope.Data.CLAIMREPSBYPARENTCOMPANYIND = "Y";
        $scope.Data.COMMENTEDITIND = "Y";
        $scope.Data.APPROVALWORKFLOWCD = "0";
        $scope.Data.BGTNOTIFYIND = "Y";
        $scope.Data.BGTMANDATORYLEVELIND = "Y";
        $scope.Data.QAREVIEWIND = "Y";
        $scope.Data.INVOICESUBMISSIONNOTIFYIND = "Y";
        $scope.Data.PWDNONALPHAIND = "1"
        $scope.Data.PWDMINLEN = "5";
        $scope.Data.PWDAGEMAX = "90";
        $scope.Data.LOGINMAXATTEMPTS = "4";
        $scope.Data.SESSIONTIMOUT = "90";
        $scope.Data.DEFAULTLINEITEMTAB = "";
        $scope.Data.TOLLFREETITLEIND = "Y";
        $scope.Data.DATAEXCHANGECONFIG = "OFF";
        $scope.Data.IsCarrierCust = "Y";
        $scope.Data.FromEmailAddress = "";
        $scope.Data.NOOFNONREUSABLERECENTPWD = "1";
        $scope.Data.MHURL = "";
        $scope.Data.Displaypwdreset = "0";
        $scope.Data.TKAPPROVALEMAILADDRESS = "";
        $scope.Data.TKAPPROVALEMAILADDRESSFROMDT = "";
        $scope.Data.ASSIGNAUDITORINVOICECOUNT = "0";
        $scope.Data.LSSRMXFIRMPROCESSINGIND = "N";
        $scope.Data.PayDTCheckNumberColumnInd = "N";
        $scope.Data.INCLUDECLAIMNUMBERINEMAILNOTIFICATION = "Y";
        $scope.Data.GLBCCAPPLYTOALLINVWHENMATTERLEVELON = "N";
        $scope.Data.SETJURISDLOCASLOSSLOC = "N";
        $scope.Data.MatterAcceptanceRequiredforBudgetStsff = "Y";
        $scope.Data.ShowOnlyFRlineitemsinFirmResponse = "N";
        $scope.Data.ShowMatterIdAsLink = "N";
        $scope.Data.AllowMatterRateEditableInStaffingFirmSide = "N";
        $scope.Data.AllowTCReconPhase = "N";
        $scope.Data.CopyDocToClonedMatter = "N";
        $scope.Data.SetManagerThreholdAmount = "0";
        $scope.Data.OnlyQAreviewinvoicesforClaimRepintodo = "N";
        $scope.Data.ShowMatterorExceptionnotestoLawFirm = "N";
        $scope.Data.AutoBudgetApprovalIND = "N";
        $scope.Data.AllowDMDocsViewFromInvoices = "N";
        $scope.Data.AllowBudgetViewFromInvoices = "N";
        $scope.Data.AutoBudgetApprovalAmount = "0";
        $scope.Data.InterimreportReminder = "0";
        $scope.Data.InterimRepByICARReminder = "0";
        $scope.Data.DisplayBudgetStaffingNotesonLineItems = "N";
        $scope.Data.AllowCustomComments = "N";
        $scope.Data.AutoCloseNonBilledMatters = "365";
        $scope.Data.TurnOffHoverHelpInInvoicePhases = "N";
        $scope.Data.AllowTrailDateReminderForLawfirm = "N";
        $('#DpApprovalProcess').data("kendoDropDownList").value("0")
        $('#DpCurrency').data("kendoDropDownList").value("USD");
        $scope.InvReductionThreshold.value(0);
        $scope.Data.BoldFontCC = "N";
        $scope.Data.TODO_NRR_NEW = "N";
        $scope.Data.ALLOW_CLONE_MATTER = "N";
        $scope.Data.RetentionNrr = "365";
        $scope.Data.RetentionEmail = "30";
        $scope.Data.EnableLegalFeatures = "N";
        $scope.Data.APPEAL_RULES_IND = "N";
        $scope.Data.EnableAutomaticBCCMatterNotes = "N";
        $scope.Data.ShowBudgetDocOnBudgetScreen = "N";
        $scope.Data.ShowBudgetTypeInd = "N";
        $scope.Data.ShowBracketInfoInSettlement = "N";
        $scope.Data.ShowDepositionOnMIP = "N";
        $scope.Data.AllowLineItemMaintain = "N";
        $scope.Data.EDIT_DECLINED_RATES_IND = "N";
        $scope.Data.EnableMannualsubmissionForUnapprovedMat = "N";
        $scope.Data.AllowSecondaryClaimRepInd = "N";
        $scope.Data.LinkLawFirmwithDivisionInd = "N";
        $scope.Data.EnableFirmNotificationInDocumentManagement = "N";
        
    };


    function validEMailFormat(str) {

        var count = 0;
        var cntReg = 0;
        var re = /^.+@[a-zA-Z0-9_-]+.+(\.\w+)+$/;
        if (re.test(str) || str == "") {

            var arr = new Array();
            str = str.replace(/;/g, ",");

            arr = str.split(',');

            for (var i = 0; i < arr.length; i++) {
                count = 0;
                count1 = 0;
                for (cntReg = 0; cntReg < arr[i].length; cntReg++) {
                    if (arr[i].charAt(cntReg) == '@')
                        count = count + 1;
                    if (cntReg > 0 && cntReg < arr[i].length - 1) {
                        if (arr[i].charAt(cntReg) == ' ')
                            count1 = count1 + 1;
                    }
                    if ((count > 1) || ((count1 > 0)))

                        return false;

                }
            }
            if ((count > 1) || ((count1 > 0))) return false;
            else return true;
        }
        return false;
    }


    jQuery.fn.AllowNumericOnly = function () {
        return this.each(function () {
            $(this).keydown(function (e) {
                var key = e.charCode || e.keyCode || 0;
                // allow backspace, tab, delete, enter, arrows, numbers and keypad numbers ONLY
                // home, end, period, and numpad decimal
                return (
                    key == 8 ||
                    key == 9 ||
                    key == 13 ||
                    key == 46 ||
                    key == 110 ||
                    key == 190 ||
                    (key >= 35 && key <= 40) ||
                    (key >= 48 && key <= 57) ||
                    (key >= 96 && key <= 105));
            });
        });
    };

    $("#txtPWDMinLen,#txtPWDAgeMAX, #txtLoginMaxAttempts,#txtSessionTimeOut,#txtNOOFNONREUSABLERECENTPWD,#txtASSIGNAUDITORINVOICECOUNT").AllowNumericOnly();

}]);