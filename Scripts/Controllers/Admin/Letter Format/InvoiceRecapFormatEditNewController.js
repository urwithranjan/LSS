
lssMvcApp.controllerProvider.register("InvoiceRecapFormatEditNewCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    commonLssService.setTitle("Invoice Recap Format");

    var Env = localStorageService.get("userProfileData").EnvId;
    var divId = localStorageService.get("userProfileData").CompanyId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var letterType = localStorageService.get("letterType");
    var lstbox = $('[name="duallistbox_sel[]"]');
    var selectedlistbox = "";
    var selectedclreplistbox = "";
    var actionId = commonLssService.getLetterFormatState().obj.InvoiceRecapFormatId; // if it is 0 then Insert and if >0 then update
    var divID = commonLssService.getLetterFormatState().obj.DivId; // External Grid
    var lobCD = commonLssService.getLetterFormatState().obj.LOBId; // External Grid
    var OfcCD = commonLssService.getLetterFormatState().obj.OfcId; // External Grid
    var DivLobFormatId = commonLssService.getLetterFormatState().obj.DivLobFormatId;
    
    $scope.LetterType = letterType;
    
    //$scope.Labels = GetScreenLocalizationLabels("AdminInvoiceRecapReconAppealFormat");
    $scope.Labels = commonLssService.getCurrentLabels();

    /*Start: Controls visiblity for different screens*/

    //If Letter Type is recap, then do not show previous reductions and prompt pay in recon divs
    if (letterType == 1) {
        $("#PrevRedDiv").hide();
        $("#IncPromptPayReconDiv").hide();
    }

    //if letter type is not of recap type, i.e. if it is recon or appeal, then hide service fee div
    if (letterType != 1) {
        $("#ServiceFeeDiv").hide();
    }
    if (letterType == 4) {
        $("#ClaimSupervisorEmail").hide();
    }

    /*End: Controls visibility*/

    /*Value getting and setting of division and LOB of common screen */
    if (actionId == 0) {
        $scope.SearchData = {
            divisionID: 0, divisonLOB: '', divisonOffice:0
        }
    }


    else if (actionId >= 0) {
        $scope.SearchData = {
            divisionID: divID, divisonLOB: lobCD, divisonOffice: OfcCD
        }
    }

    $scope.Search = function () {
    }
    /*End Setting value*/

    /*Validations Section */

    // 1. Start Email Validation //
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

    //End Email Validation //

    // Listbox disabled or enabled event handling

    $scope.ChangeListBoxState = function () {
        if ($scope.chkSubFormatInd == 'N') {
            $('select[name="duallistbox_sel[]_helper2"]').prop('disabled', true);
            $('select[name="duallistbox_sel[]_helper1"]').prop('disabled', true);
            //LSS-12653 after uncheck on Subject Format Indicator move all and remove all buttons was not disabled.
            $('select[name="duallistbox_sel[]"]').parent().find('.moveall').prop('disabled', true);
            $('select[name="duallistbox_sel[]"]').parent().find('.move').prop('disabled', true);
            $('select[name="duallistbox_sel[]"]').parent().find('.removeall').prop('disabled', true);
            $('select[name="duallistbox_sel[]"]').parent().find('.remove').prop('disabled', true);
        }

        else if ($scope.chkSubFormatInd == 'Y') {
            $('select[name="duallistbox_sel[]_helper2"]').prop('disabled', false);
            $('select[name="duallistbox_sel[]_helper1"]').prop('disabled', false);
            //LSS-12653 after uncheck on Subject Format Indicator move all and remove all buttons was not disabled.
            $('select[name="duallistbox_sel[]"]').parent().find('.moveall').prop('disabled', false);
            $('select[name="duallistbox_sel[]"]').parent().find('.move').prop('disabled', false);
            $('select[name="duallistbox_sel[]"]').parent().find('.removeall').prop('disabled', false);
            $('select[name="duallistbox_sel[]"]').parent().find('.remove').prop('disabled', false);
        }
    };

    //End Handling 

    //Handling events for claim rep list boxes LSS-5507
    $scope.ChangeClrepListBoxState = function () {
        if ($scope.chkDOfficeEmailAddress == 'N' || $scope.chkIncludeClaimRepEmailInd == 'N') {
            $('select[name="clreplistbox_sel[]_helper2"]').prop('disabled', true);
            $('select[name="clreplistbox_sel[]_helper1"]').prop('disabled', true);
            $('select[name="clreplistbox_sel[]"]').parent().find('.moveall').prop('disabled', true);
            $('select[name="clreplistbox_sel[]"]').parent().find('.move').prop('disabled', true);
            $('select[name="clreplistbox_sel[]"]').parent().find('.removeall').prop('disabled', true);
            $('select[name="clreplistbox_sel[]"]').parent().find('.remove').prop('disabled', true);
        }

        else if ($scope.chkDOfficeEmailAddress == 'Y' && $scope.chkIncludeClaimRepEmailInd == 'Y') {
            $('select[name="clreplistbox_sel[]_helper2"]').prop('disabled', false);
            $('select[name="clreplistbox_sel[]_helper1"]').prop('disabled', false);
            $('select[name="clreplistbox_sel[]"]').parent().find('.moveall').prop('disabled', false);
            $('select[name="clreplistbox_sel[]"]').parent().find('.move').prop('disabled', false);
            $('select[name="clreplistbox_sel[]"]').parent().find('.removeall').prop('disabled', false);
            $('select[name="clreplistbox_sel[]"]').parent().find('.remove').prop('disabled', false);
        }
    };

    //Claim rep threshold ind must be visible only if the lettertype is i.e. Recap's LSS-5507
    $scope.ShowThreshold = function () {
        if (letterType != 1) {
            $('#chkMetThresholdInd').prop('disabled', true);
        }
    };
    //End Handling events for claimrep list boxes

    // Start: Save Button All validations

    var validator = $("#commonLetterFormatForm").kendoValidator({
        rules: {
            FeesToDateRule: function (input) {
                var isValid = true;
                var FeesToDateVal = $('#txtFeesToDateTitle').val();
                if (input.is("[name=txtFeesToDateTitle]")) {
                    if (typeof FeesToDateVal == null || FeesToDateVal == "")
                        isValid = false;
                }
                return isValid;
            },

            ExpensesToDateRule: function (input) {
                var isValid = true;
                var ExpensesToDateVal = $('#txtExpensesToDateTitle').val();
                if (input.is("[name=txtExpensesToDateTitle]")) {
                    if (typeof ExpensesToDateVal == null || ExpensesToDateVal == "")
                        isValid = false;
                }
                return isValid;
            },

            TotalsToDateRule: function (input) {
                var isValid = true;
                var TotalsToDateVal = $('#txtTotalsToDateTitle').val();
                if (input.is("[name=txtTotalsToDateTitle]")) {
                    if (typeof TotalsToDateVal == null || TotalsToDateVal == "")
                        isValid = false;
                }
                return isValid;
            },

            PaymentAmtRule: function (input) {
                var isValid = true;
                var PaymentAmtVal = $('#txtPayAmountTitle').val();
                if (input.is("[name=txtPayAmountTitle]")) {
                    if (typeof PaymentAmtVal == null || PaymentAmtVal == "")
                        isValid = false;
                }
                return isValid;
            },

            EmailAddRule: function (input) {
                var isValid = true;
                var EmailAddVal = $('#txtEmailAddress').val();
                if (input.is("[name=txtEmailAddress]")) {
                    if (!validEMailFormat(EmailAddVal))
                        isValid = false;
                }
                return isValid;
            },

            EmailTextAreaRule: function (input) {
                var isValid = true;
                var EmailTextAreaVal = $('#txtEmailTextArea').val();
                if (input.is("[name=txtEmailTextArea]")) {
                    if (EmailTextAreaVal.length > 2000)
                        isValid = false;
                }
                return isValid;
            },

            CalcRemDedRule: function (input) {
                var isValid = true;
                var CalcRemDedVal = $('#txtRemDeductiblesTitle').val();
                if (input.is("[name=txtRemDeductiblesTitle]")) {
                    if (($scope.chkCalculateRemDeductible == 'Y') && (typeof CalcRemDedVal == null || CalcRemDedVal == ""))
                        isValid = false;
                }
                return isValid;
            },

            DedAmtRule: function (input) {
                var isValid = true;
                var DedAmtVal = $('#txtDedAmountTitle').val();
                if (input.is("[name=txtDedAmountTitle]")) {
                    if (($scope.chkCalculateRemDeductible == 'Y') && (typeof DedAmtVal == null || DedAmtVal == ""))
                        isValid = false;
                }
                return isValid;
            },

            SchoolToPayRule: function (input) {
                var isValid = true;
                var SchoolToPayVal = $('#txtSchoolToPayTitle').val();
                if (input.is("[name=txtSchoolToPayTitle]")) {
                    if (($scope.chkCalculateRemDeductible == 'Y') && (typeof SchoolToPayVal == null || SchoolToPayVal == ""))
                        isValid = false;
                }
                return isValid;
            },

            SCSToPayRule: function (input) {
                var isValid = true;
                var SCSToPayVal = $('#txtSCSToPayTitle').val();
                if (input.is("[name=txtSCSToPayTitle]")) {
                    if (($scope.chkCalculateRemDeductible == 'Y') && (typeof SCSToPayVal == null || SCSToPayVal == ""))
                        isValid = false;
                }
                return isValid;
            }
        },
        messages: {
            FeesToDateRule: $scope.Labels.ErrorMsgFeetoDate,
            ExpensesToDateRule: $scope.Labels.ErrorMsgExptoDate,
            TotalsToDateRule: $scope.Labels.ErrorMsgTottoDate,
            PaymentAmtRule: $scope.Labels.ErrorMsgPayAmount,
            EmailAddRule: $scope.Labels.ErrorMsgInvalidEmail,
            EmailTextAreaRule: $scope.Labels.ErrorMsgEmailTextArea,
            CalcRemDedRule: $scope.Labels.ErrorMsgRemDedReq,
            DedAmtRule: $scope.Labels.ErrorMsgDedAmntReq,
            SchoolToPayRule: $scope.Labels.ErrorMsgSchoolToPayReq,
            SCSToPayRule: $scope.Labels.ErrorMsgSCSToPayReq
        }
    }).data("kendoValidator");

    /* End Validations section*/

    if (commonLssService.getLetterFormatState().obj != undefined) {
        $scope.DivName = commonLssService.getLetterFormatState().obj.Division;
    }

    $("#footer").hide();

    $(".vwpanel-close").click(function () {
        $("#footer").show();

    });

    $scope.Cancel = function () {
        commonLssService.LetterPanelId = 'CommonLetterFormat';
        commonLssService.setLetterFormatState({  });
        $("#footer").show();

    }

    //Common JSON Data for all Address Codes Dropdown
    var data = [
    {
        text: "", value: ""
    },
    {
        text: "D-Division", value: "D"
    },
    {
        text: "DO-Division Office", value: "DO"
    },
    {
        text: "F-Law Firm", value: "F"
    },
    {
        text: "FO-Law Firm Office", value: "FO"
    }
    ];

    var dataRecap = [
    {
        text: "WITHOUT NOTES", value: "WITHOUT NOTES"
    },
    {
        text: "WITH NOTES", value: "WITH NOTES"
    }
    ];
    var dataApplysharePct = [
    {
        text: "No", value: "0"
    },
    {
        text: "Yes", value: "1"
    },
    {
        text: "Share pct not applicable", value: "2"  //LSS-11770
    }
    ];
    //Creating Kendo DropDownList for 1st, 2nd and 3rd Address Code

    $("#cb1stAddrCd").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: data,
        index: 0
    });

    $("#cb2ndAddrCd").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: data,
        index: 0
    });

    $("#cb3rdAddrCd").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: data,
        index: 0
    });

    //End DropDownList Generation
    $("#txtApplySharePct").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: dataApplysharePct,
        index: 0
    });

    $("#ddlDefaultRecapFormat").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: dataRecap,
        index: 0
    });

    //For Creating Dual List Box
    $scope.lstData = [
    {
        value: "Adjuster Name"
    }, {
        value: "Claim number"
    },
    {
        value: "Firm Invoice Number"
    },
    {
        value: "LSS Invoice Id"
    },
    {
        value: "Matter Name"
    },
    {
        value: "Matter Id"
    },
    {
        value: "Payable Discount Amount"
    }];

    if (letterType != 4) {
        $scope.lstData.push({ value: "Division" }, { value: "Division Office" });
    }
    
    var duallstbox = $('.eItems').bootstrapDualListbox({
        
    });

    //Clrep dual list box
    var clreplstbox = $('.clrep').bootstrapDualListbox({

    });
    //end clrep dual list box
    var action = "";
    // End Creating Dual List Box
    $scope.upDownFunc = function (action) {
        var Val = "";
        var control = $('[name="duallistbox_sel[]_helper2')["0"];
        if (!angular.isUndefined(control)) {
            if (control.options.length > 0) {
                for (var i = 0; i < control.options.length; i++) {
                    if (control.options[i].selected == true) {
                        if (action === "UP" && i!==0) {
                            Val = control.options[i].previousElementSibling.innerHTML;
                            control.options[i].previousElementSibling.innerHTML = control.options[i].innerHTML;
                            control.options[i].innerHTML = Val;
                            control.options[i].previousElementSibling.selected = true;
                        }
                        else if (action === "DOWN" && i !== control.options.length-1) {
                            Val = control.options[i].nextSibling.innerHTML;
                            control.options[i].nextSibling.innerHTML = control.options[i].innerHTML;
                            control.options[i].innerHTML = Val;
                            control.options[i].nextSibling.selected = true;
                        }
                        Val = "";
                        control.options[i].selected = false;
                        return;
                    }

                }
            }
        }
    }
    // Function to generate dynamic HTML for ListBox
    $scope.Loadlstbox = function () {
        duallstbox.trigger('bootstrapDualListbox.refresh');
        var items;
        $.each($scope.lstData, function (i, item) {
            duallstbox.append("<option>" + item.value + "</option>");
        });
        duallstbox.trigger('bootstrapDualListbox.refresh');
    };
    // Emd HTML generation

    // For Default on Insert or default click

    $scope.lstDataDef =
        [{
            value: "Adjuster Name"
        }, {
            value: "Claim number"
        }, {
            value: "Firm Invoice Number"
        }, {
            value: "LSS Invoice Id"
        },
        {
            value: "Matter Name"
        },
        {
            value: "Matter Id"
        },
        {
            value: "Payable Discount Amount"
        }];

    if (letterType != 4) {
        $scope.lstDataDef.push({ value: "Division" }, { value: "Division Office" });
    }

    $scope.LoadlstboxDef = function () {
        $('#SelectItem').empty();
        duallstbox.trigger('bootstrapDualListbox.refresh');
        var items;
        $.each($scope.lstDataDef, function (i, item) {
            duallstbox.append("<option>" + item.value + "</option>");
        });
        duallstbox.trigger('bootstrapDualListbox.refresh');
    };
    // End Default for Insert

    //Set Default Values and get the values of controls to be sent to API for Insertion
    $scope.Default = function () {
        $scope.txtInvoiceTitle = "Invoice Id:";
        $scope.txtMatterIdTitle = "Matter Id:";
        $scope.txtClaimNumberTitle = "Claim Number:";
        $scope.txtFirmInvoiceTitle = "Invoice Firm Id:";
        $scope.txtMatterNameTitle = "Matter Name:";
        $scope.txtClaimRepTitle = "Claim Rep:";
        $scope.txtOccurrenceNumberTitle = "Occurrence Number:";
        $scope.txtOccurrenceDescTitle = ""; // To be checked
        $scope.txtLOBCdTitle = "Line of Bus.:";
        $scope.txtLOBDescTitle = "Line of Business:";
        $scope.txtBusUnitTitle = "Business Unit:";
        $scope.txtFeesToDateTitle = "Fees to Date:";
        $scope.txtExpensesToDateTitle = "Expenses To Date:";
        $scope.txtTotalsToDateTitle = "Totals To Date:";
        $scope.txtPayAmountTitle = "Pay This Amount:";
        $scope.txtClosing = "";
        $scope.txtInsuredNameTitle = "";
        $scope.txtFromSenderTitle = "";
        $scope.txtEmailAddress = "";
        $scope.txtEmailTextArea = "";
        $scope.txtClosing = "";
        $scope.chkClmRepInd = 'Y';
        $scope.chkTKSummaryInd = 'Y';
        $('#cb1stAddrCd').data("kendoDropDownList").value(""); // DDL
        $('#cb2ndAddrCd').data("kendoDropDownList").value(""); // DDL
        $('#cb3rdAddrCd').data("kendoDropDownList").value(""); // DDL
        $('#txtApplySharePct').data("kendoDropDownList").value("0"); // DDL        
        $scope.chkAuditorPhoneInd = 'N';
        $scope.chkLiSeqInd = 'N';
        $scope.txtAuditorTitle = "";
        $scope.chkSubFormatInd = 'N';
        $scope.chkExpCdSummary = 'N';
        $('#SelectItem').empty()
        $scope.LoadlstboxDef(); // It will load the list box data which is currently in scope
        $('#ddlDefaultRecapFormat').data("kendoDropDownList").value("WITHOUT NOTES"); // Use ddlDefaultRecapFormat.value() to get the current selected value while sending to API
        $scope.chkfrmEmailInd = 'N';
        $scope.chkIncludeClaimManagerAsCC = 'N';
        $scope.chkHighlightReducedLines = 'Y';
        $scope.chkReviewingOption = 'N';
        $scope.chkDOfficeEmailAddress = 'N';
        $scope.chkExcludeCurrencyCode = 'N';
        $scope.chkIncludeServiceFeeRecap = 'N';
        $scope.chkCalculateRemDeductible = 'Y';
        $scope.txtRemDeductiblesTitle = "Remaining Deductibles:";
        $scope.chkSendToDeductibleUnit = 'N';
        $scope.txtDedAmountTitle = "Deductible Amount:";
        $scope.txtSchoolToPayTitle = "School To Pay Amount:";
        $scope.txtSCSToPayTitle = "SCS Pay This Amount:";
        //$scope.txtApplySharePct = "0";
        $scope.chkSharePctSplitInd = 'N';
        $scope.chkIncludeClaimRepEmailInd = 'N';
        $scope.chkEmailToAuxClaimRepInd = 'N';
        $scope.chkEmailToClaimSupInd = 'N';
        $scope.chkHideFeeExpenseTotalonRecap = 'N'; //LSS-13100
        //$(".bootstrap-duallistbox-container").find("*").prop("disabled", true); // Because on load of insert format, the listbox is always disabled
        $('select[name="duallistbox_sel[]_helper2"]').prop('disabled', true);
        $('select[name="duallistbox_sel[]_helper1"]').prop('disabled', true);
        //LSS-12653 after uncheck on Subject Format Indicator move all and remove all buttons was not disabled.
        $('select[name="duallistbox_sel[]"]').parent().find('.moveall').prop('disabled', true);
        $('select[name="duallistbox_sel[]"]').parent().find('.move').prop('disabled', true);
        $('select[name="duallistbox_sel[]"]').parent().find('.removeall').prop('disabled', true);
        $('select[name="duallistbox_sel[]"]').parent().find('.remove').prop('disabled', true);

        $scope.chkPreviousReductions = 'N'; // Additional Elements in Recon
        $scope.chkIncludePromptPayToReconInd = 'N'; // Additional Elements in Recon
        $scope.txtClaimRepThreshold = 0; //Default value for recap threshold
        $scope.getAllClaimRep(); //master listbox for default
        $scope.chkRecapThresholdInd = 'N';
        $scope.ShowThreshold();
        $scope.ChangeClrepListBoxState();   //Default check for claim rep list box
    }

    //End Values Getting for Insert

    // Get values from database to be set for controls when an update is going to happen
    $scope.DefaultForUpdate = function () {
        
        $.ajax({
            url: getInvoiceRecapFormatDataAPI,
            data: {
                envId: Env,
                formatId: actionId, // Its Invoice Recap Format ID
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.txtInvoiceTitle = result.InvoiceRecapReconAppealLetter[0].InvoiceID_Title;
                $scope.txtMatterIdTitle = result.InvoiceRecapReconAppealLetter[0].MatterID_Title;
                $scope.txtClaimNumberTitle = result.InvoiceRecapReconAppealLetter[0].ClaimNumber_Title;
                $scope.txtFirmInvoiceTitle = result.InvoiceRecapReconAppealLetter[0].FirmInvoiceID_Title;
                $scope.txtMatterNameTitle = result.InvoiceRecapReconAppealLetter[0].MatterName_Title;
                $scope.txtClaimRepTitle = result.InvoiceRecapReconAppealLetter[0].ClaimRep_Title;
                $scope.txtOccurrenceNumberTitle = result.InvoiceRecapReconAppealLetter[0].OccNumber_Title;
                $scope.txtOccurrenceDescTitle = result.InvoiceRecapReconAppealLetter[0].OccDesc_Title; // To be checked
                $scope.txtFeesToDateTitle = result.InvoiceRecapReconAppealLetter[0].FeesDate_Title;
                $scope.txtExpensesToDateTitle = result.InvoiceRecapReconAppealLetter[0].ExpensesDate_Title;
                $scope.txtTotalsToDateTitle = result.InvoiceRecapReconAppealLetter[0].TotalDate_Title;
                $scope.txtPayAmountTitle = result.InvoiceRecapReconAppealLetter[0].PaymentAmount_Title;
                $scope.txtClosing = result.InvoiceRecapReconAppealLetter[0].ClosingComments;
                $scope.txtInsuredNameTitle = result.InvoiceRecapReconAppealLetter[0].InsuredsName_Title;
                $scope.txtFromSenderTitle = result.InvoiceRecapReconAppealLetter[0].FromSender;
                $scope.txtEmailAddress = result.InvoiceRecapReconAppealLetter[0].EMAIL_ADDRESS;
                $scope.txtEmailTextArea = result.InvoiceRecapReconAppealLetter[0].email_text_area;
                $scope.txtClosing = result.InvoiceRecapReconAppealLetter[0].ClosingComments;
                $scope.chkClmRepInd = result.InvoiceRecapReconAppealLetter[0].INCLUDE_CLAIMREP_AS_CC_IND;
                $scope.chkTKSummaryInd = result.InvoiceRecapReconAppealLetter[0].Include_TK_SUM_IND;
                $('#cb1stAddrCd').data("kendoDropDownList").value(result.InvoiceRecapReconAppealLetter[0].FirstAddressCd); // DDL
                $('#cb2ndAddrCd').data("kendoDropDownList").value(result.InvoiceRecapReconAppealLetter[0].SecondAddressCd); // DDl
                $('#cb3rdAddrCd').data("kendoDropDownList").value(result.InvoiceRecapReconAppealLetter[0].ThirdAddressCd); // DDL
                $scope.chkAuditorPhoneInd = result.InvoiceRecapReconAppealLetter[0].INCLUDE_AUDITOR_PHONE_IND;
                $scope.chkLiSeqInd = result.InvoiceRecapReconAppealLetter[0].INCLUDE_LISEQ_IND;
                $scope.txtAuditorTitle = result.InvoiceRecapReconAppealLetter[0].Auditor;
                $scope.chkSubFormatInd = result.InvoiceRecapReconAppealLetter[0].RECAP_SUB_FORMAT_IND;
                $scope.chkExpCdSummary = result.InvoiceRecapReconAppealLetter[0].DISPLAY_EXPENSE_CODE_SUMMARY_IND;
                $('#ddlDefaultRecapFormat').data("kendoDropDownList").value(result.InvoiceRecapReconAppealLetter[0].DEFAULT_RECAP_FORMAT); // DDL
                $scope.chkfrmEmailInd = result.InvoiceRecapReconAppealLetter[0].include_firm_email_address_in_recap;
                $scope.chkIncludeClaimManagerAsCC = result.InvoiceRecapReconAppealLetter[0].INCLUDE_CLAIMMANAGER_AS_CC_IND;
                $scope.chkHighlightReducedLines = result.InvoiceRecapReconAppealLetter[0].highlight_reduced_lines_in_recap;
                $scope.chkReviewingOption = result.InvoiceRecapReconAppealLetter[0].reviewing_option_ind;
                $scope.chkDOfficeEmailAddress = result.InvoiceRecapReconAppealLetter[0].Include_Division_Office_email_address;
                $scope.chkExcludeCurrencyCode = result.InvoiceRecapReconAppealLetter[0].Exclude_Currency_Code;
                $scope.chkIncludeServiceFeeRecap = result.InvoiceRecapReconAppealLetter[0].Include_Service_Fee_Recap;
                $scope.chkCalculateRemDeductible = result.InvoiceRecapReconAppealLetter[0].CALCULATE_REMAINING_DEDUCTIBLE_IND;
                $scope.txtRemDeductiblesTitle = result.InvoiceRecapReconAppealLetter[0].RemainingDeductibles_Title;
                $scope.chkSendToDeductibleUnit = result.InvoiceRecapReconAppealLetter[0].SEND_TO_DTU_UNIT_IND;
                $scope.txtDedAmountTitle = result.InvoiceRecapReconAppealLetter[0].Deductible_Amount_Title;
                $scope.txtSchoolToPayTitle = result.InvoiceRecapReconAppealLetter[0].School_to_Pay_Title;
                $scope.txtSCSToPayTitle = result.InvoiceRecapReconAppealLetter[0].SCS_To_Pay_Title;
                //$scope.txtApplySharePct = result.InvoiceRecapReconAppealLetter[0].APPLY_SHARE_PCT_CD;
                $('#txtApplySharePct').data("kendoDropDownList").value(result.InvoiceRecapReconAppealLetter[0].APPLY_SHARE_PCT_CD); // DDL        
                $scope.chkSharePctSplitInd = result.InvoiceRecapReconAppealLetter[0].SHARE_PCT_SPLIT_IND;
                $scope.chkIncludeClaimRepEmailInd = result.InvoiceRecapReconAppealLetter[0].Include_ClaimRep_Email_in_to_ind;
                $scope.chkEmailToAuxClaimRepInd = result.InvoiceRecapReconAppealLetter[0].IsSendEmailToSecondaryClaimRepInd;
                $scope.chkPreviousReductions = result.InvoiceRecapReconAppealLetter[0].previous_reductions_ind; // Additional Elements in Recon
                $scope.chkIncludePromptPayToReconInd = result.InvoiceRecapReconAppealLetter[0].INCLUDE_PROMPTPAY_TO_RECON_IND; // Additional Elements in Recon
                $scope.txtLOBCdTitle = result.InvoiceRecapReconAppealLetter[0].lobCd;
                $scope.txtLOBDescTitle = result.InvoiceRecapReconAppealLetter[0].lobDesc;
                $scope.txtBusUnitTitle = result.InvoiceRecapReconAppealLetter[0].busUnit;
                $scope.txtClaimRepThreshold = result.InvoiceRecapReconAppealLetter[0].thresholdUnit;    //Threshold unit i.e. number of mails to be sent to claim rep
                $scope.chkRecapThresholdInd = result.InvoiceRecapReconAppealLetter[0].recapThresholdInd;
                $scope.chkHideFeeExpenseTotalonRecap = result.InvoiceRecapReconAppealLetter[0].HideFeeExpenseTotalonRecap; //LSS-13100
                $scope.chkEmailToClaimSupInd = result.InvoiceRecapReconAppealLetter[0].IsSendEmailToClaimSupervisorInd;
                //Destination List Box Data
                $scope.Loadlstbox1 = function () {
                    for (var k = 0; k < result.InvoiceRecapReconAppealSubject.length; k++) {
                        duallstbox.append("<option selected>" + result.InvoiceRecapReconAppealSubject[k].recap_sub_col_name.toString() + "</option>");
                    }

                    duallstbox.trigger('bootstrapDualListbox.refresh');
                };

                $scope.Loadlstbox1();

                //End Destination List Box Data Setup

                // Source ListBox Data
                var index = 0;
                for (var i = 0; i < result.InvoiceRecapReconAppealSubject.length; i++) {
                    for (var j = 0; j < $scope.lstData.length; j++) {
                        if (result.InvoiceRecapReconAppealSubject[i].recap_sub_col_name.toString() == $scope.lstData[j].value) {
                            index = $scope.lstData.indexOf($scope.lstData[j]);
                            $scope.lstData.splice(index, 1);
                        }
                        index = 0;
                    }
                }
                $scope.Loadlstbox();
                // End Source List Box Data

                //if ($scope.chkSubFormatInd == 'N') {
                //    $(".bootstrap-duallistbox-container").find("*").prop("disabled", true);
                //}
                $scope.ChangeListBoxState();    //changing list box state of subject format

                $scope.LoadSelectedClrepLst = function () { //LSS-5507
                    clreplstbox.trigger('bootstrapDualListbox.refresh');
                    for (var k = 0; k < result.selectedClaimrep.length; k++) {
                        clreplstbox.append("<option selected>" + result.selectedClaimrep[k].Claimrep.toString() + "</option>");
                    }

                    clreplstbox.trigger('bootstrapDualListbox.refresh');
                };
                $scope.LoadSelectedClrepLst();
                $scope.getAllClaimRep();
                $scope.ShowThreshold(); //Making threshold ind visible only for recap
                $scope.ChangeClrepListBoxState();   //Default check for claim rep list box
            },
            error: function (result) {
            }
        });
    }
    $scope.getAllClaimRep = function () { //LSS-5507
        $.ajax({
            url: getAllClaimRep,
            data: {
                envId: Env,
                division: divID // all Claimrep on basis of division id
            },
            dataType: "json",
            async: false,
            success: function (result) {
                clreplstbox.trigger('bootstrapDualListbox.refresh');
                for (var k = 0; k < result.length; k++) {
                    clreplstbox.append("<option>" + result[k].Claimrep.toString() + "</option>");
                }
                clreplstbox.trigger('bootstrapDualListbox.refresh');
            },
            error: function (result) {
            }

        });
    }


    // End getting values for update

    // Setting Default values for Page dynamically for Insert and Update

    if (actionId == 0) {
        $scope.Default(); // To get the default values on load of javascript
    }
    else if (actionId >= 0) {
        $scope.DefaultForUpdate();
    }

    // End Default values setting

    //Inserting/Updation into database: If actionId = 0 => Insert Else If >=0 => Update
    function getDuallstboxArray()
    {
        var SubjectLine = "";
        var control = $('[name="duallistbox_sel[]_helper2')["0"].options;
        if (!angular.isUndefined(control) && control.length > 0)
        {
            for (var a = 0; a < control.length; a++) {
                SubjectLine = SubjectLine + '~' + control[a].innerHTML;
            }
        }
        return SubjectLine == "" ? "" : SubjectLine.slice(1);
    }
    //function for inserting selected claim rep at the time of insert and update both LSS-5507
    function getSelectedlstboxArray() {
        var clRep = "";
        var control = $('[name="clreplistbox_sel[]_helper2')["0"].options;
        if (!angular.isUndefined(control) && control.length > 0) {
            for (var a = 0; a < control.length; a++) {
                clRep = clRep + '~' + control[a].innerHTML;
            }
        }
        return clRep == "" ? "" : clRep.slice(1);
    }

    $scope.Save = function () {
        if (validator.validate()) {
            var control = $('[name="duallistbox_sel[]_helper2')["0"].options;
            if (!angular.isUndefined(control) && control.length > 0){
                selectedlistbox = getDuallstboxArray();
            }
            
            var control1 = $('[name="clreplistbox_sel[]_helper2')["0"].options;
            if (!angular.isUndefined(control1) && control1.length > 0) {
                selectedclreplistbox = getSelectedlstboxArray();
            }
            if (actionId == 0) {
                if ($scope.txtClaimRepThreshold == "") {
                    $scope.txtClaimRepThreshold = 0;
                }
                $.ajax({
                    url: insertInvoiceRecapFormatAPI,
                    data: {
                        envId: Env,
                        sInvoiceId: $scope.txtInvoiceTitle,
                        sInvoiceFirmId: $scope.txtFirmInvoiceTitle,
                        sMatterId: $scope.txtMatterIdTitle,
                        sMatterName: $scope.txtMatterNameTitle,
                        sClmNumber: $scope.txtClaimNumberTitle,
                        sClmRep: $scope.txtClaimRepTitle,
                        sOccNumber: $scope.txtOccurrenceNumberTitle,
                        sFeesDt: $scope.txtFeesToDateTitle,
                        sExpDt: $scope.txtExpensesToDateTitle,
                        sTotalDt: $scope.txtTotalsToDateTitle,
                        sPayment: $scope.txtPayAmountTitle,
                        sClosing: $scope.txtClosing,
                        formatId: 0, // This ID is not being used in stored proceudre of inserting recap format and hence, we can give any value
                        sInsured: $scope.txtInsuredNameTitle,
                        sSender: $scope.txtFromSenderTitle,
                        sEmailAddr: $scope.txtEmailAddress,
                        sIncludeTKSumInd: $scope.chkTKSummaryInd,
                        sIncludeClmRepInd: $scope.chkClmRepInd,
                        sIncludeAuditorPhoneInd: $scope.chkAuditorPhoneInd,
                        sIncludeLiSeqInd: $scope.chkLiSeqInd,
                        sEmployeeID: EmployeeId,
                        sFstAddrCd: $('#cb1stAddrCd').data("kendoDropDownList").value(),
                        sSndAddrCd: $('#cb2ndAddrCd').data("kendoDropDownList").value(),
                        sTrdAddrCd: $('#cb3rdAddrCd').data("kendoDropDownList").value(),
                        sEmailTextArea: $scope.txtEmailTextArea,
                        sIncludeSubjectFormatInd: $scope.chkSubFormatInd,
                        sOccDesc: $scope.txtOccurrenceDescTitle,
                        ExcludeCdSummaryInd: $scope.chkExpCdSummary,
                        DefaultRecapFormat: $('#ddlDefaultRecapFormat').data("kendoDropDownList").value(),
                        sAuditor: $scope.txtAuditorTitle,
                        DivisionId: $scope.SearchData.divisionID, // To be got from Grid
                        divLob: $scope.SearchData.divisonLOB, // To be got from Grid
                        letterType: letterType, // To be got from grid
                        sChkHighlightReducedLines: $scope.chkHighlightReducedLines,
                        sChkPreviousReductions: $scope.chkPreviousReductions, // For Recon Letter, it will be visible and we will get its value
                        sChkReviewingOption: $scope.chkReviewingOption,
                        sChkDivisionOfficeEmailAddress: $scope.chkDOfficeEmailAddress,
                        sChkExcludeCurrencyCode: $scope.chkExcludeCurrencyCode,
                        sChkIncludeServiceFeeRecap: $scope.chkIncludeServiceFeeRecap,
                        sChkIncludeClaimManagerCC: $scope.chkIncludeClaimManagerAsCC,
                        sChkCalculateRemDeductible: $scope.chkCalculateRemDeductible,
                        sRemDeductiblesTitle: $scope.txtRemDeductiblesTitle,
                        sChkSendToDeductibleUnit: $scope.chkSendToDeductibleUnit,
                        sIsIncludePromptPayToReconInd: $scope.chkIncludePromptPayToReconInd, // For Recon Letter, it will be visible and we will get its value
                        sDeductibleAmountTitle: $scope.txtDedAmountTitle,
                        sSchoolToPayTitle: $scope.txtSchoolToPayTitle,
                        sSCSToPayTitle: $scope.txtSCSToPayTitle,
                        APPLY_SHARE_PCT_CD: $('#txtApplySharePct').data("kendoDropDownList").value(), //$scope.txtApplySharePct, // Additional param for update
                        sIsIncludeChkSharePctSplitInd: $scope.chkSharePctSplitInd,
                        sIsChkIncludeClaimRepEmailInd: $scope.chkIncludeClaimRepEmailInd,
                        IsSendEmailToSecondaryClaimRepInd: $scope.chkEmailToAuxClaimRepInd, 
                        sIsChkRecapThresholdInd: $scope.chkRecapThresholdInd,
                        value: selectedlistbox,
                        selectedclreps : selectedclreplistbox,
                        divOfficeId: $scope.SearchData.divisonOffice,
                        sIschkHideFeeExpenseTotalonRecap: $scope.chkHideFeeExpenseTotalonRecap, //LSS- 13100
                        lobCd: $scope.txtLOBCdTitle,
                        lobDesc: $scope.txtLOBDescTitle,
                        busUnit: $scope.txtBusUnitTitle,
                        thresholdUnit: $scope.txtClaimRepThreshold,
                        sIncludeFrmEmailInd: $scope.chkfrmEmailInd, //LSS-12653 create new format and check Include Firm Email Address
                        IsSendEmailToClaimSupervisorInd: $scope.chkEmailToClaimSupInd
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        //JIRA:2858 Making changes as per 'Mayank and Diane' to return to the previous page after data has been saved. 
                        //This will remove the backward compatibility of the LSS versions as we provide the option in previous versions to remain on same page.

                        if (result > 0){
                            //bootbox.dialog({
                            //    message: $scope.Labels.SuccessMsgDataSaved, title: "Success"
                            //});
                            showLssNotification('', $scope.Labels.SuccessMsgDataSaved, 'success');
                            $scope.Cancel();
                        }
                        else if (result == 0)
                            //bootbox.alert({
                            //    message: $scope.Labels.ErrorMsgFormatExisting, title: "Error"
                            //});
                            showLssNotification('', $scope.Labels.ErrorMsgFormatExisting, 'Error');
                    },
                    error: function (result) {

                    }
                });
            }

            else if (actionId > 0) {
                if ($scope.txtClaimRepThreshold == "") {
                    $scope.txtClaimRepThreshold = 0;
                }
                $.ajax({
                    url: updateInvoiceRecapFormatAPI,
                    data: {
                        envId: Env,
                        sInvoiceId: $scope.txtInvoiceTitle,
                        sInvoiceFirmId: $scope.txtFirmInvoiceTitle,
                        sMatterId: $scope.txtMatterIdTitle,
                        sMatterName: $scope.txtMatterNameTitle,
                        sClmNumber: $scope.txtClaimNumberTitle,
                        sClmRep: $scope.txtClaimRepTitle,
                        sOccNumber: $scope.txtOccurrenceNumberTitle,
                        sFeesDt: $scope.txtFeesToDateTitle,
                        sExpDt: $scope.txtExpensesToDateTitle,
                        sTotalDt: $scope.txtTotalsToDateTitle,
                        sPayment: $scope.txtPayAmountTitle,
                        sClosing: $scope.txtClosing,
                        formatId: actionId, // This ID is not being used in stored proceudre of inserting recap format and hence, we can give any value
                        sInsured: $scope.txtInsuredNameTitle,
                        sSender: $scope.txtFromSenderTitle,
                        sEmailAddr: $scope.txtEmailAddress,
                        sIncludeTKSumInd: $scope.chkTKSummaryInd,
                        sIncludeClmRepInd: $scope.chkClmRepInd,
                        sIncludeAuditorPhoneInd: $scope.chkAuditorPhoneInd,
                        sIncludeFrmEmailInd: $scope.chkfrmEmailInd, // Additional paramter for update
                        sIncludeLiSeqInd: $scope.chkLiSeqInd,
                        sEmployeeID: EmployeeId,
                        sFstAddrCd: $('#cb1stAddrCd').data("kendoDropDownList").value(),
                        sSndAddrCd: $('#cb2ndAddrCd').data("kendoDropDownList").value(),
                        sTrdAddrCd: $('#cb3rdAddrCd').data("kendoDropDownList").value(),
                        sEmailTextArea: $scope.txtEmailTextArea,
                        sIncludeSubjectFormatInd: $scope.chkSubFormatInd,
                        sOccDesc: $scope.txtOccurrenceDescTitle,
                        ExcludeCdSummaryInd: $scope.chkExpCdSummary,
                        DefaultRecapFormat: $('#ddlDefaultRecapFormat').data("kendoDropDownList").value(),
                        sAuditor: $scope.txtAuditorTitle,
                        DivisionId: $scope.SearchData.divisionID, // To be got from Internal Grid
                        divLob: $scope.SearchData.divisonLOB, // To be got from Internal Grid
                        divLOBFormatID: DivLobFormatId,
                        letterType: letterType,
                        sChkHighlightReducedLines: $scope.chkHighlightReducedLines,
                        sChkPreviousReductions: $scope.chkPreviousReductions, // For Recon Letter, it will be true and we will get its value
                        sChkReviewingOption: $scope.chkReviewingOption,
                        sChkDivisionOfficeEmailAddress: $scope.chkDOfficeEmailAddress,
                        sChkExcludeCurrencyCode: $scope.chkExcludeCurrencyCode,
                        sChkIncludeServiceFeeRecap: $scope.chkIncludeServiceFeeRecap,
                        sChkIncludeClaimManagerCC: $scope.chkIncludeClaimManagerAsCC,
                        sChkCalculateRemDeductible: $scope.chkCalculateRemDeductible,
                        sRemDeductiblesTitle: $scope.txtRemDeductiblesTitle,
                        sChkSendToDeductibleUnit: $scope.chkSendToDeductibleUnit,
                        sIsIncludePromptPayToReconInd: $scope.chkIncludePromptPayToReconInd, // For Recon Letter, it will be true and we will get its value
                        sDeductibleAmountTitle: $scope.txtDedAmountTitle,
                        sSchoolToPayTitle: $scope.txtSchoolToPayTitle,
                        sSCSToPayTitle: $scope.txtSCSToPayTitle,
                        sApplySharePctwithSIR: $('#txtApplySharePct').data("kendoDropDownList").value(), //$scope.txtApplySharePct, // Additional param for update
                        sIsIncludeChkSharePctSplitInd: $scope.chkSharePctSplitInd,
                        sIsChkIncludeClaimRepEmailInd: $scope.chkIncludeClaimRepEmailInd,
                        IsSendEmailToSecondaryClaimRepInd: $scope.chkEmailToAuxClaimRepInd,
                        sIsChkRecapThresholdInd : $scope.chkRecapThresholdInd,
                        value: selectedlistbox,
                        selectedclreps : selectedclreplistbox,
                        divOfficeId: $scope.SearchData.divisonOffice,
                        sIschkHideFeeExpenseTotalonRecap: $scope.chkHideFeeExpenseTotalonRecap, //LSS-13100
                        lobCd: $scope.txtLOBCdTitle,
                        lobDesc: $scope.txtLOBDescTitle,
                        busUnit: $scope.txtBusUnitTitle,
                        thresholdUnit: $scope.txtClaimRepThreshold,
                        IsSendEmailToClaimSupervisorInd: $scope.chkEmailToClaimSupInd
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        //JIRA:2858: Making changes as per 'Mayank and Diane' to return to the previous page after data has been saved. 
                        //This will remove the backward compatibility of the LSS versions as we provide the option in previous versions to remain on same page.

                        if (result == 1){
                            //bootbox.dialog({
                            //    message: $scope.Labels.SuccessMsgDataSaved, title: "Success"
                            //});
                            showLssNotification('', $scope.Labels.SuccessMsgDataSaved, 'success');
                            $scope.Cancel();
                        }
                        else if (result == 0)
                            //bootbox.alert({
                            //    message: $scope.Labels.ErrorMsgFormatExisting, title: "Error"
                            //});
                            showLssNotification('', $scope.Labels.ErrorMsgFormatExisting, 'Error');
                    },
                    error: function (result) {
                    }
                });
            }
        }
    };

    //End Insert/Update
}]);