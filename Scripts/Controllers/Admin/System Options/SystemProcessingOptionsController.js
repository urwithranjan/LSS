lssMvcApp.controllerProvider.register("SystemProcessingOptionCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();

    commonLssService.setTitle("System Processing Options");

    var _envid = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    
    var preventAction = false;
    $scope.systemProcessingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS System Processing Options Grid Export', 'systemProcessingOptionGrid'));// load Report
    $scope.LoadSystemProcessingOptionData = new kendo.data.DataSource({
        type: "json",

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getSystemProcessingOption,
                    dataType: "json",
                    data: {
                        envId: _envid
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        
                    }

                });


            },

            update: function (options) {
                preventAction = false;
                EditSystemProcessingOption(options.data);


            },
            create: function (options) {
                preventAction = false;
                InsertSystemProcessingOption(options.data);


            },


        },

        schema: {
            model: {
                id: "DIVISION_ID",
                fields: {
                    DIVISION_ID: { editable: false, nullable: false },              // Hard coded value need to check how we can get selected value. 
                    DIVISION: { validation: { required: true }, defaultValue: { index: 0 }, nullable: false },// CompanyName: options.DIVISION.CompanyName 
                    //DIVISION: { validation: { required: true }, defaultValue: null },
                    use_cpr_ind: { defaultValue: "N" },
                    claims_interface_exists: { defaultValue: "N" },
                    add_matters_intake_ind: { defaultValue: "N" },
                    add_timekeepers_intake_ind: { defaultValue: "N" },
                    make_added_compliance_cd_primary_ind: { defaultValue: "N" },
                    extended_header_override: { defaultValue: " " },
                    report_share_pct_onrecap_ind: { defaultValue: "N" },
                    ASTERISK_CLAIM_NO_EMAIL_SUBJECT: { defaultValue: "N" },
                    cpr_threshold_amt: { defaultValue: 0 },
                    utbms_codes_required_ind: { defaultValue: "N" },
                    cpr_over_threshold_to_finalization: { defaultValue: "0" },
                    validate_claim_number_ind: { defaultValue: "N" },
                    USE_DIVISION_IN_EXACT_MATCH_IND: { defaultValue: "N" },
                    USE_CLAIM_IN_EXACT_MATCH_IND: { defaultValue: "N" },
                    allow_global_budget_approval_ind: { defaultValue: "N" },
                    claim_split_ind: { defaultValue: "N" },
                    Convert_to_PDF_Ind: { defaultValue: "N" },
                    CC_Manager: { defaultValue: "N" },
                    CC_SUPERVISOR: { defaultValue: "N" },
                    TPE_recap_submit_ind: { defaultValue: "N" },
                    email_submitter_on_submission_ind: { defaultValue: "N" },
                    TPE_recap_approval_ind: { defaultValue: "N" },
                    email_submitter_on_approval_ind: { defaultValue: "N" },
                    zeroPaymentRecordsInd: { defaultValue: "N" },
                    creditPaymentRecordsInd: { defaultValue: "N" },
                    displayApprovalEmailInd: { defaultValue: "Y" },
                    attachReceiptWithRecapInd: { defaultValue: "Y" },
                    AutobotToSendInvoiceRecapInd: { defaultValue: "N" },
                    ExcludeUploadICARDocumentsInd: { defaultValue: "N" },
                    AppealNotificationEmailInd: { defaultValue: "N" },
                    AllowMultipleFirmMatterInd: { defaultValue: "N" },
                    INVOICE_SUBMISSION_NOTIFY_IND: { defaultValue: "N" },
                    Matter_Budget_Threshold: { defaultValue: "0" },
                    SERVICE_FEE_RATE: { defaultValue: "0" },
                    firm_assignment_approval: { defaultValue: "N" },
                    use_highest_approved_paralegal_rate: { defaultValue: "Y" },
                    apply_tk_rate_increase_to_new_matters_only: { defaultValue: "N" }
                }

            }
        },
        pageSize: $scope.systemProcessingGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }

    });


    $scope.systemProcessingGridOptions.dataSource = $scope.LoadSystemProcessingOptionData;

    $scope.systemProcessingGridOptions.resizable = true;

    $scope.systemProcessingGridOptions.columns = [
        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
            { name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem }],
            width: "100px"
        },
        {
            field: "DIVISION.CompanyName", title: $scope.Labels.CompanyName, editor: CompanyNameDropDownEditor, template: "#=DIVISION.CompanyName#",
            headerAttributes: { style: "white-space: normal;" },
            minResizableWidth: 140,
        },
        {
            field: "use_cpr_ind", title: $scope.Labels.UseCPRMilestone,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal; min-width: 140px" },
            editor: "<label><input name='use_cpr_ind' type='radio' checked data-bind='checked:use_cpr_ind' ng-model='use_cpr_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
            + "<label><input name='use_cpr_ind' type='radio' data-bind='checked:use_cpr_ind' ng-model='use_cpr_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "add_timekeepers_intake_ind", title: $scope.Labels.AddTimekeepersIntake,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='add_timekeepers_intake_ind' type='radio' data-bind='checked:add_timekeepers_intake_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
           + "<label><input name='add_timekeepers_intake_ind' type='radio' data-bind='checked:add_timekeepers_intake_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "make_added_compliance_cd_primary_ind", title: $scope.Labels.MakeCompCodePrimary,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='make_added_compliance_cd_primary_ind' type='radio' data-bind='checked:make_added_compliance_cd_primary_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
           + "<label><input name='make_added_compliance_cd_primary_ind' type='radio' data-bind='checked:make_added_compliance_cd_primary_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "claims_interface_exists", title: $scope.Labels.ClaimInterfaceExists,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='claims_interface_exists' type='radio' data-bind='checked:claims_interface_exists' value='Y'>&nbsp;Yes&nbsp;</label>"
           + "<label><input name='claims_interface_exists' type='radio' data-bind='checked:claims_interface_exists' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "extended_header_override", title: $scope.Labels.ExtHeaderOverride,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" }
        },
        {
            field: "report_share_pct_onrecap_ind", title: $scope.Labels.RptSharePCT,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='report_share_pct_onrecap_ind' type='radio' data-bind='checked:report_share_pct_onrecap_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                     + "<label><input name='report_share_pct_onrecap_ind' type='radio' data-bind='checked:report_share_pct_onrecap_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "ASTERISK_CLAIM_NO_EMAIL_SUBJECT", title: 'Claim number prefixed with asterisk in Email subjects',
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='ASTERISK_CLAIM_NO_EMAIL_SUBJECT' type='radio' data-bind='checked:ASTERISK_CLAIM_NO_EMAIL_SUBJECT' value='Y'>&nbsp;Yes&nbsp;</label>"
                + "<label><input name='ASTERISK_CLAIM_NO_EMAIL_SUBJECT' type='radio' data-bind='checked:ASTERISK_CLAIM_NO_EMAIL_SUBJECT' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "cpr_threshold_amt", title: $scope.Labels.CPRThresholdAmt,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" }
        },
        {
            field: "utbms_codes_required_ind", title: $scope.Labels.UtbmsCodesReq,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='utbms_codes_required_ind' type='radio' data-bind='checked:utbms_codes_required_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                    + "<label><input name='utbms_codes_required_ind' type='radio' data-bind='checked:utbms_codes_required_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "cpr_over_threshold_to_finalization", title: $scope.Labels.CPROverThreshToFin,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" }
        },
        {
            field: "validate_claim_number_ind", title: $scope.Labels.ValidateClaimNo,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='validate_claim_number_ind' type='radio' data-bind='checked:validate_claim_number_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                            + "<label><input name='validate_claim_number_ind' type='radio' data-bind='checked:validate_claim_number_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "USE_DIVISION_IN_EXACT_MATCH_IND", title: $scope.Labels.UseDivInExactMatch,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='USE_DIVISION_IN_EXACT_MATCH_IND' type='radio' data-bind='checked:USE_DIVISION_IN_EXACT_MATCH_IND' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                        + "<label><input name='USE_DIVISION_IN_EXACT_MATCH_IND' type='radio' data-bind='checked:USE_DIVISION_IN_EXACT_MATCH_IND' value='N'>&nbsp;No&nbsp;</label>"
        },
        {

            field: "USE_CLAIM_IN_EXACT_MATCH_IND", title: $scope.Labels.UseClaimInExactMatch,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='USE_CLAIM_IN_EXACT_MATCH_IND' type='radio' data-bind='checked:USE_CLAIM_IN_EXACT_MATCH_IND' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                                        + "<label><input name='USE_CLAIM_IN_EXACT_MATCH_IND' type='radio' data-bind='checked:USE_CLAIM_IN_EXACT_MATCH_IND' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "allow_global_budget_approval_ind", title: $scope.Labels.AllGlobalBudAppInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='allow_global_budget_approval_ind' type='radio' data-bind='checked:allow_global_budget_approval_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                                      + "<label><input name='allow_global_budget_approval_ind' type='radio' data-bind='checked:allow_global_budget_approval_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "claim_split_ind", title: $scope.Labels.ClaimSplitInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" }
        },
        {
            field: "Convert_to_PDF_Ind", title: $scope.Labels.ConvertToPDF,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='Convert_to_PDF_Ind' type='radio' data-bind='checked:Convert_to_PDF_Ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                            + "<label><input name='Convert_to_PDF_Ind' type='radio' data-bind='checked:Convert_to_PDF_Ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "CC_Manager", title: $scope.Labels.IncludeCcManBudgetVio,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='CC_Manager' type='radio' data-bind='checked:CC_Manager' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='CC_Manager' type='radio' data-bind='checked:CC_Manager' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "CC_SUPERVISOR", title: $scope.Labels.IncludeCcSupBudVio,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='CC_SUPERVISOR' type='radio' data-bind='checked:CC_SUPERVISOR' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='CC_SUPERVISOR' type='radio' data-bind='checked:CC_SUPERVISOR' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "TPE_recap_submit_ind", title: $scope.Labels.SendTPERecapSubInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='TPE_recap_submit_ind' type='radio' data-bind='checked:TPE_recap_submit_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                          + "<label><input name='TPE_recap_submit_ind' type='radio' data-bind='checked:TPE_recap_submit_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        //  Include Cc Submitter On Submission
        {
            field: "email_submitter_on_submission_ind", title: $scope.Labels.IncludeCcSubSub,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='email_submitter_on_submission_ind' type='radio' data-bind='checked:email_submitter_on_submission_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='email_submitter_on_submission_ind' type='radio' data-bind='checked:email_submitter_on_submission_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "TPE_recap_approval_ind", title: $scope.Labels.SendTPERecapAppInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='TPE_recap_approval_ind' type='radio' data-bind='checked:TPE_recap_approval_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='TPE_recap_approval_ind' type='radio' data-bind='checked:TPE_recap_approval_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        //Include Cc Submitter On Approval
        {
            field: "email_submitter_on_approval_ind", title: $scope.Labels.IncludeCcSubApp,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='email_submitter_on_approval_ind' type='radio' data-bind='checked:email_submitter_on_approval_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='email_submitter_on_approval_ind' type='radio' data-bind='checked:email_submitter_on_approval_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "zeroPaymentRecordsInd", title: $scope.Labels.ZeroPayRecordsInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='zeroPaymentRecordsInd' type='radio' data-bind='checked:zeroPaymentRecordsInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                          + "<label><input name='zeroPaymentRecordsInd' type='radio' data-bind='checked:zeroPaymentRecordsInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "creditPaymentRecordsInd", title: $scope.Labels.CreditPayRecordsInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='creditPaymentRecordsInd' type='radio' data-bind='checked:creditPaymentRecordsInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='creditPaymentRecordsInd' type='radio' data-bind='checked:creditPaymentRecordsInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "displayApprovalEmailInd", title: $scope.Labels.DispApprovalEmailInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='displayApprovalEmailInd' type='radio' data-bind='checked:displayApprovalEmailInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='displayApprovalEmailInd' type='radio' data-bind='checked:displayApprovalEmailInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "attachReceiptWithRecapInd", title: $scope.Labels.AttRecRecapInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='attachReceiptWithRecapInd' type='radio' data-bind='checked:attachReceiptWithRecapInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='attachReceiptWithRecapInd' type='radio' data-bind='checked:attachReceiptWithRecapInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "AutobotToSendInvoiceRecapInd", title: $scope.Labels.AutoSendInvRecapInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='AutobotToSendInvoiceRecapInd' type='radio' data-bind='checked:AutobotToSendInvoiceRecapInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                           + "<label><input name='AutobotToSendInvoiceRecapInd' type='radio' data-bind='checked:AutobotToSendInvoiceRecapInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "ExcludeUploadICARDocumentsInd", title: $scope.Labels.ExcUploadICARDocInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='ExcludeUploadICARDocumentsInd' type='radio' data-bind='checked:ExcludeUploadICARDocumentsInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                          + "<label><input name='ExcludeUploadICARDocumentsInd' type='radio' data-bind='checked:ExcludeUploadICARDocumentsInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "AppealNotificationEmailInd", title: $scope.Labels.SendAppealNotEmail,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='AppealNotificationEmailInd' type='radio' data-bind='checked:AppealNotificationEmailInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                          + "<label><input name='AppealNotificationEmailInd' type='radio' data-bind='checked:AppealNotificationEmailInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "AllowMultipleFirmMatterInd", title: $scope.Labels.AllowMulFirmsforMatter,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='AllowMultipleFirmMatterInd' type='radio' data-bind='checked:AllowMultipleFirmMatterInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                          + "<label><input name='AllowMultipleFirmMatterInd' type='radio' data-bind='checked:AllowMultipleFirmMatterInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "add_matters_intake_ind", title: $scope.Labels.AddNewMatInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='add_matters_intake_ind' type='radio' data-bind='checked:add_matters_intake_ind' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                            + "<label><input name='add_matters_intake_ind' type='radio' data-bind='checked:add_matters_intake_ind' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "INVOICE_SUBMISSION_NOTIFY_IND", title: $scope.Labels.InvSubNotifyInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" },
            //editor: "<label><input name='INVOICE_SUBMISSION_NOTIFY_IND' type='radio' data-bind='checked:INVOICE_SUBMISSION_NOTIFY_IND' value='Y'>&nbsp;Yes&nbsp;</label>"
            //                                               + "<label><input name='INVOICE_SUBMISSION_NOTIFY_IND' type='radio' data-bind='checked:INVOICE_SUBMISSION_NOTIFY_IND' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "Matter_Budget_Threshold", title: $scope.Labels.MatBudgetThreshold,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal" }

        },
         {
             field: "SERVICE_FEE_RATE", title: $scope.Labels.ServicesFeeRate, editor: serviceFeeRateEditor, template: "#=SERVICE_FEE_RATE#",
             minResizableWidth: 140,
             headerAttributes: { style: "white-space: normal" }
         },
        {
            field: "firm_assignment_approval", title: $scope.Labels.FirmAppAssInd,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal; min-width: 140px" },
            editor: "<label><input name='firm_assignment_approval' type='radio' checked data-bind='checked:firm_assignment_approval' ng-model='firm_assignment_approval' value='Y'>&nbsp;Yes&nbsp;</label>"
            + "<label><input name='firm_assignment_approval' type='radio' data-bind='checked:firm_assignment_approval' ng-model='firm_assignment_approval' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "use_highest_approved_paralegal_rate", title: $scope.Labels.UseHighestApprovedParalegalRate,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal; min-width: 140px" },
            editor: "<label><input name='use_highest_approved_paralegal_rate' type='radio' checked data-bind='checked:use_highest_approved_paralegal_rate' ng-model='use_highest_approved_paralegal_rate' value='Y'>&nbsp;Yes&nbsp;</label>"
            + "<label><input name='use_highest_approved_paralegal_rate' type='radio' data-bind='checked:use_highest_approved_paralegal_rate' ng-model='use_highest_approved_paralegal_rate' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "apply_tk_rate_increase_to_new_matters_only", title: $scope.Labels.ApplyTKRateIncreasetoNewMattersOnly,
            minResizableWidth: 140,
            headerAttributes: { style: "white-space: normal; min-width: 140px" },
            editor: "<label><input name='apply_tk_rate_increase_to_new_matters_only' type='radio' data-bind='checked:apply_tk_rate_increase_to_new_matters_only' ng-model='apply_tk_rate_increase_to_new_matters_only' value='Y'>&nbsp;Yes&nbsp;</label>"
            + "<label><input name='apply_tk_rate_increase_to_new_matters_only' type='radio' checked data-bind='checked:apply_tk_rate_increase_to_new_matters_only' ng-model='apply_tk_rate_increase_to_new_matters_only' value='N'>&nbsp;No&nbsp;</label>"
        }
    ];

    function serviceFeeRateEditor(container, options) {
        $('<input data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoNumericTextBox({
                min: 0.00,
                max:999.99,
                spinners:false
            });
    }

    $scope.systemProcessingGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.systemProcessingGridOptions.autobind = true;
    $scope.systemProcessingGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    function InsertSystemProcessingOption(options) {
        var ClaimSplitInd = options.claim_split_ind;
        if (ClaimSplitInd.toUpperCase() != "C" && ClaimSplitInd.toUpperCase() != "N" && ClaimSplitInd.toUpperCase() != "Y") {
            bootbox.alert({
                message: $scope.Labels.Msg,
                title: $scope.Labels.Error
            });
            return false;
        }
        else {
            var DivisionID = $("#DivisionId").data("kendoComboBox").value();
            
            $.ajax({
                url: InsertSystemProcessingOptionAPI,
                dataType: "json",
                data: {
                    envId: _envid,
                    division_id: DivisionID,
                    use_cpr_ind: options.use_cpr_ind,
                    budget_process_ind: " ",
                    claims_interface_exists: options.claims_interface_exists,
                    eft_processing_ind: " ",
                    billing_cycle_ind: " ",
                    LAST_UPDATED_BY: EmployeeId,
                    add_matters_intake_ind: options.add_matters_intake_ind,
                    add_timekeepers_intake_ind: options.add_timekeepers_intake_ind,
                    allow_add_tk_thru_bgt: " ",
                    use_tk_budget_only_ind: " ",
                    allow_rate_mods_in_bgt: " ",
                    make_added_compliance_cd_primary_ind: options.make_added_compliance_cd_primary_ind,
                    extended_header_override: options.extended_header_override,
                    report_share_pct_onrecap_ind: options.report_share_pct_onrecap_ind,
                    ASTERISK_CLAIM_NO_EMAIL_SUBJECT: options.ASTERISK_CLAIM_NO_EMAIL_SUBJECT,
                    cpr_threshold_amt: options.cpr_threshold_amt === "" ? 0 : options.cpr_threshold_amt,
                    utbms_codes_required_ind: options.utbms_codes_required_ind,
                    cpr_over_threshold_to_finalization: options.cpr_over_threshold_to_finalization === "" ? 0 : options.cpr_over_threshold_to_finalization,
                    validate_claim_number_ind: options.validate_claim_number_ind,
                    use_division_in_exact_match_ind: options.USE_DIVISION_IN_EXACT_MATCH_IND,
                    use_claim_in_exact_match_ind: options.USE_CLAIM_IN_EXACT_MATCH_IND,
                    allow_global_budget_approval_ind: options.allow_global_budget_approval_ind,
                    claim_split_ind: options.claim_split_ind === null ? "N" : options.claim_split_ind,
                    Convert_to_PDF_Ind: options.Convert_to_PDF_Ind,
                    CC_Manager: options.CC_Manager,
                    CC_SUPERVISOR: options.CC_SUPERVISOR,              ///   Need to check mapping of this field
                    TPE_recap_submit_ind: options.TPE_recap_submit_ind,
                    email_submitter_on_submission_ind: options.email_submitter_on_submission_ind,
                    TPE_recap_approval_ind: options.TPE_recap_approval_ind,
                    email_submitter_on_approval_ind: options.email_submitter_on_approval_ind,
                    zeroPaymentRecordsInd: options.zeroPaymentRecordsInd,
                    creditPaymentRecordsInd: options.creditPaymentRecordsInd,
                    displayApprovalEmailInd: options.displayApprovalEmailInd,
                    attachReceiptWithRecapInd: options.attachReceiptWithRecapInd,
                    AutobotToSendInvoiceRecapInd: options.AutobotToSendInvoiceRecapInd,
                    ExcludeUploadICARDocumentsInd: options.ExcludeUploadICARDocumentsInd,
                    AppealNotificationEmailInd: options.AppealNotificationEmailInd,
                    AllowMultipleFirmMatterInd: options.AllowMultipleFirmMatterInd,
                    INVOICE_SUBMISSION_NOTIFY_IND: options.INVOICE_SUBMISSION_NOTIFY_IND,
                    Matter_Budget_Threshold: options.Matter_Budget_Threshold === "" ? 0 : options.Matter_Budget_Threshold,
                    SERVICE_FEE_RATE: options.SERVICE_FEE_RATE === "" ? 0 : options.SERVICE_FEE_RATE,
                    firm_assignment_approval: options.firm_assignment_approval,
                    use_highest_approved_paralegal_rate: options.use_highest_approved_paralegal_rate,
                    apply_tk_rate_increase_to_new_matters_only: options.apply_tk_rate_increase_to_new_matters_only
                },
                async: false,
                cache: false,
                success: function (result) {
                    var grid = $("#systemProcessingOptionGrid").data("kendoGrid");
                    grid.dataSource.read();

                },
                error: function (result) {
                    var DivisionName = $("#DivisionId").data("kendoComboBox").text();
                    if (result.responseText.indexOf("PRIMARY KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                        bootbox.alert({
                            message: DivisionName + " already exists in the System Processing list. Please select another division.",
                            title: "Error"
                        });
                    }
                }
            });
        }
    }

    function EditSystemProcessingOption(options) {
       
        var ClaimSplitInd = options.claim_split_ind;
        if (ClaimSplitInd.toUpperCase() != "C" && ClaimSplitInd.toUpperCase() != "N" && ClaimSplitInd.toUpperCase() != "Y") {
            bootbox.alert({
                message: $scope.Labels.Msg,
                title: $scope.Labels.Error
            });
            return false;
        }
        else {
            $.ajax({
                url: updateSystemProcessingOptionAPI,
                dataType: "json",
                data: {
                    envId: _envid,
                    division_id: options.DIVISION_ID,
                    use_cpr_ind: options.use_cpr_ind,
                    budget_process_ind: options.budget_process_ind,
                    claims_interface_exists: options.claims_interface_exists,
                    eft_processing_ind: options.eft_processing_ind,
                    billing_cycle_ind: options.billing_cycle_ind,
                    LAST_UPDATED_BY: EmployeeId,
                    add_matters_intake_ind: options.add_matters_intake_ind,
                    add_timekeepers_intake_ind: options.add_timekeepers_intake_ind,
                    allow_add_tk_thru_bgt: options.allow_add_tk_thru_bgt,
                    use_tk_budget_only_ind: options.use_tk_budget_only_ind,
                    allow_rate_mods_in_bgt: options.allow_rate_mods_in_bgt,
                    make_added_compliance_cd_primary_ind: options.make_added_compliance_cd_primary_ind,
                    extended_header_override: options.extended_header_override,
                    report_share_pct_onrecap_ind: options.report_share_pct_onrecap_ind,
                    ASTERISK_CLAIM_NO_EMAIL_SUBJECT: options.ASTERISK_CLAIM_NO_EMAIL_SUBJECT,
                    cpr_threshold_amt: options.cpr_threshold_amt === "" ? 0 : options.cpr_threshold_amt,
                    utbms_codes_required_ind: options.utbms_codes_required_ind,
                    cpr_over_threshold_to_finalization: options.cpr_over_threshold_to_finalization === "" ? 0 : options.cpr_over_threshold_to_finalization,
                    validate_claim_number_ind: options.validate_claim_number_ind,
                    use_division_in_exact_match_ind: options.USE_DIVISION_IN_EXACT_MATCH_IND,
                    use_claim_in_exact_match_ind: options.USE_CLAIM_IN_EXACT_MATCH_IND,
                    allow_global_budget_approval_ind: options.allow_global_budget_approval_ind,
                    claim_split_ind: options.claim_split_ind === null ? "N" : options.claim_split_ind,
                    Convert_to_PDF_Ind: options.Convert_to_PDF_Ind,
                    CC_Manager: options.CC_Manager,
                    CC_SUPERVISOR: options.CC_SUPERVISOR,
                    TPE_recap_submit_ind: options.TPE_recap_submit_ind,
                    email_submitter_on_submission_ind: options.email_submitter_on_submission_ind,
                    TPE_recap_approval_ind: options.TPE_recap_approval_ind,
                    email_submitter_on_approval_ind: options.email_submitter_on_approval_ind,
                    zeroPaymentRecordsInd: options.zeroPaymentRecordsInd,
                    creditPaymentRecordsInd: options.creditPaymentRecordsInd,
                    displayApprovalEmailInd: options.displayApprovalEmailInd,
                    attachReceiptWithRecapInd: options.attachReceiptWithRecapInd,
                    AutobotToSendInvoiceRecapInd: options.AutobotToSendInvoiceRecapInd,
                    ExcludeUploadICARDocumentsInd: options.ExcludeUploadICARDocumentsInd,
                    AppealNotificationEmailInd: options.AppealNotificationEmailInd,
                    AllowMultipleFirmMatterInd: options.AllowMultipleFirmMatterInd,
                    INVOICE_SUBMISSION_NOTIFY_IND: options.INVOICE_SUBMISSION_NOTIFY_IND,
                    Matter_Budget_Threshold: options.Matter_Budget_Threshold === "" ? 0 : options.Matter_Budget_Threshold,
                    SERVICE_FEE_RATE: options.SERVICE_FEE_RATE === "" ? 0 : options.SERVICE_FEE_RATE,
                    firm_assignment_approval: options.firm_assignment_approval,
                    use_highest_approved_paralegal_rate: options.use_highest_approved_paralegal_rate,
                    apply_tk_rate_increase_to_new_matters_only: options.apply_tk_rate_increase_to_new_matters_only
                },
                async: false,
                cache: false,
                success: function (result) {
                    var grid = $("#systemProcessingOptionGrid").data("kendoGrid");
                    grid.dataSource.read();

                },
                error: function (result) {
                }
            });
        }
    }

    function deleteItem(e) {
if(e)
e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.Confirm +" :(" + dataItem.company_name + ")?",//dataItem.DIVISION.CompanyName
            title: $scope.Labels.Alert,
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {
                        var division_id = dataItem.DIVISION_ID;
                        $.ajax({
                            url: deleteSystemProcessingOptionAPI,
                            data: {
                                iEnvId: _envid,
                                lId: division_id,

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#systemProcessingOptionGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });

    }
    $scope.systemProcessingGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.systemProcessingGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS System Processing Options Grid Export', 'systemProcessingOptionGrid');
        preventAction = false;
       
        var grid = $('#systemProcessingOptionGrid').data('kendoGrid');
        $.each(grid.columns, function (index, element) {
            grid.autoFitColumn(index);
        });
    }
    $scope.systemProcessingGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            var dropdownlist = $("#DivisionId").data("kendoComboBox");
            dropdownlist.enable(false);
            if (typeof e.model.use_highest_approved_paralegal_rate != 'undefined' && e.model.use_highest_approved_paralegal_rate.length == 0) {
                e.container.find("input[name='use_highest_approved_paralegal_rate'][value='Y']").prop('checked', true);
                e.model.use_highest_approved_paralegal_rate = 'Y';
                e.model.dirty = true;
            }
            if (typeof e.model.apply_tk_rate_increase_to_new_matters_only != 'undefined' && e.model.apply_tk_rate_increase_to_new_matters_only.length == 0) {
                e.container.find("input[name='apply_tk_rate_increase_to_new_matters_only'][value='N']").prop('checked', true);
                e.model.apply_tk_rate_increase_to_new_matters_only = 'N';
                e.model.dirty = true;
            }
        }
        else
        {
            var dropdownlist = $("#DivisionId").data("kendoComboBox");
            dropdownlist.select(0);
            e.container.find("input[name='use_highest_approved_paralegal_rate'][value='Y']").prop('checked', true);
            e.model.use_highest_approved_paralegal_rate = 'Y';
            e.container.find("input[name='apply_tk_rate_increase_to_new_matters_only'][value='N']").prop('checked', true);
            e.model.apply_tk_rate_increase_to_new_matters_only = 'N';
            e.model.dirty = true;
        }
        e.container.find("input[name='cpr_over_threshold_to_finalization'],input[name='cpr_threshold_amt'],input[name='Matter_Budget_Threshold']").attr('maxlength', '5');
        e.container.find("input[name='cpr_over_threshold_to_finalization'],input[name='cpr_threshold_amt'],input[name='Matter_Budget_Threshold']").AllowNumericOnly();
        e.container.find("input[name='claim_split_ind']").attr('maxlength', '1');
    }


    //Load division dropdown while adding 
    function CompanyNameDropDownEditor(container, options) {
        var CompanyNameDatasouce = null;
        $.ajax({
            url: getSystemProcessingOptionDivisionsAPI,
            dataType: "json",
            data: {
                Envid: _envid,
                Empid: EmployeeId
            },
            async: false,
            cache: false,
            success: function (result) {
                CompanyNameDatasouce = result;

            },
            error: function (result) {
            }
        });

        $scope.CompanyNameDatasouce = new kendo.data.DataSource({
            type: "json",
            data: CompanyNameDatasouce
        });

        $('<input id="DivisionId"  name="DivisionId"   data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataSource: $scope.CompanyNameDatasouce,
                dataTextField: "CompanyName",
                dataValueField: "DivisionId",
            });
    }

    jQuery.fn.AllowNumericOnly = function () {
        return this.each(function () {
            $(this).keydown(function (e) {
                var key = e.charCode || e.keyCode || 0;
                if (key < 20 || key == 46 || /[0-9]/.test(e.key))
                    return true
                else
                    return false;
            });
        });
    };
}]);